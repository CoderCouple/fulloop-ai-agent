"""Bring your own key: resolve which API key a user's session runs on, and validate new keys.

Resolution order for a provider: the user's own key → the server's key (if ALLOW_SERVER_KEYS and the
user has free interviews left, see SERVER_KEY_FREE_SESSIONS) → error asking the user to add a key.
"""

from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .config import Settings
from .db import ProviderKey, ServerKeyUsage
from .llm.base import LLMError, LLMProvider, ProviderUnavailableError
from .llm.registry import all_providers, get_provider
from .secrets_box import KeyDecryptionError, decrypt

log = logging.getLogger(__name__)

# Providers that accept user keys, with where users create them.
KEY_PROVIDERS: dict[str, dict[str, str]] = {
    "anthropic": {"label": "Anthropic Claude", "key_url": "https://console.anthropic.com/settings/keys"},
    "openai": {"label": "OpenAI", "key_url": "https://platform.openai.com/api-keys"},
}
VALIDATE_TIMEOUT_S = 15.0


class ProviderKeyRequired(ProviderUnavailableError):
    code = "provider_key_required"


class InvalidKeyError(LLMError):
    code = "invalid_key"


@dataclass
class ProviderStatus:
    source: str | None  # "user" | "server" | None
    key_hint: str | None
    model: str | None


def label(provider: str) -> str:
    return KEY_PROVIDERS.get(provider, {}).get("label") or provider


def server_key_usable(settings: Settings, provider: str) -> bool:
    cls = all_providers().get(provider)
    return bool(cls and settings.allow_server_keys and cls.configured(settings))


async def user_key_row(db: AsyncSession, user_id: str, provider: str) -> ProviderKey | None:
    return await db.scalar(select(ProviderKey).where(ProviderKey.user_id == user_id, ProviderKey.provider == provider))


async def provider_status(db: AsyncSession, settings: Settings, user_id: str, provider: str) -> ProviderStatus:
    if provider in KEY_PROVIDERS and settings.allow_user_keys:
        row = await user_key_row(db, user_id, provider)
        if row is not None:
            return ProviderStatus("user", row.key_hint, row.model)
    if server_key_usable(settings, provider):
        return ProviderStatus("server", None, None)
    return ProviderStatus(None, None, None)


async def free_sessions_left(db: AsyncSession, settings: Settings, user_id: str) -> int | None:
    """Interviews this user may still start on the server's keys; None means no limit."""
    cap = settings.server_key_free_sessions
    if cap is None:
        return None
    used = await db.scalar(select(ServerKeyUsage.sessions_used).where(ServerKeyUsage.user_id == user_id)) or 0
    return max(cap - used, 0)


def free_sessions_used_message() -> str:
    return "You've used your free interview. Add your own Anthropic Claude or OpenAI API key in Settings → AI providers to keep practicing."


async def count_server_session(db: AsyncSession, settings: Settings, user_id: str) -> None:
    """Count a new interview against the user's free allowance (call before committing the session)."""
    if settings.server_key_free_sessions is None:
        return
    row = await db.get(ServerKeyUsage, user_id, with_for_update=True)
    if row is None:
        db.add(ServerKeyUsage(user_id=user_id, sessions_used=1, updated_at=now()))
    else:
        row.sessions_used += 1
        row.updated_at = now()


async def resolve_provider(
    db: AsyncSession, settings: Settings, user_id: str, name: str, model: str | None = None, *, allow_server: bool = True
) -> LLMProvider:
    """Build the provider for this user: their own key first, then the server's, else ask for a key.

    allow_server=False skips the server's key, e.g. for an interview that was started on the user's own key.
    """
    if name not in KEY_PROVIDERS:
        return get_provider(name, settings, model)  # e.g. the fake provider, extra adapters
    if settings.allow_user_keys:
        row = await user_key_row(db, user_id, name)
        if row is not None:
            try:
                key = decrypt(settings, user_id, name, row.encrypted_key)
            except KeyDecryptionError as e:
                log.warning("stored %s key for user %s could not be decrypted", name, user_id)
                raise ProviderKeyRequired(f"Your saved {label(name)} key can't be read anymore. Add it again in Settings → AI providers.") from e
            chosen = model or row.model
            if name == "openai" and not (chosen or settings.openai_model):
                raise ProviderKeyRequired("Choose an OpenAI model for your key in Settings → AI providers.")
            return get_provider(name, settings, chosen, api_key=key)
    if allow_server and server_key_usable(settings, name):
        return get_provider(name, settings, model)
    raise ProviderKeyRequired(f"Add your {label(name)} API key in Settings → AI providers.")


def server_key_allowed(settings: Settings, session) -> bool:
    """With a free-interview limit, an interview started on the user's own key never falls back to the server's."""
    return settings.server_key_free_sessions is None or (session.flags or {}).get("key_source") != "user"


async def validate_key(provider: str, api_key: str, model: str | None) -> None:
    """Check a key with a cheap, read-only API call. Raises InvalidKeyError or ProviderUnavailableError."""
    try:
        async with asyncio.timeout(VALIDATE_TIMEOUT_S):
            if provider == "anthropic":
                await _validate_anthropic(api_key, model)
            elif provider == "openai":
                await _validate_openai(api_key, model)
            else:
                raise InvalidKeyError(f"{provider} doesn't support personal API keys.")
    except TimeoutError as e:
        raise ProviderUnavailableError(f"{label(provider)} didn't respond. Try again.") from e


async def _validate_anthropic(api_key: str, model: str | None) -> None:
    import anthropic

    client = anthropic.AsyncAnthropic(api_key=api_key, max_retries=0)
    try:
        if model:
            await client.models.retrieve(model)
        else:
            await client.models.list(limit=1)
    except (anthropic.AuthenticationError, anthropic.PermissionDeniedError) as e:
        raise InvalidKeyError("Anthropic rejected this key. Check it and try again.") from e
    except anthropic.NotFoundError as e:
        raise InvalidKeyError(f"This key works, but the model '{model}' wasn't found.") from e
    except anthropic.APIConnectionError as e:
        raise ProviderUnavailableError("Could not reach Anthropic to check the key.") from e
    except anthropic.APIStatusError as e:
        raise ProviderUnavailableError(f"Anthropic returned an error ({e.status_code}) while checking the key.") from e


async def _validate_openai(api_key: str, model: str | None) -> None:
    import openai

    client = openai.AsyncOpenAI(api_key=api_key, max_retries=0)
    try:
        if model:
            await client.models.retrieve(model)
        else:
            await client.models.list()
    except (openai.AuthenticationError, openai.PermissionDeniedError) as e:
        raise InvalidKeyError("OpenAI rejected this key. Check it and try again.") from e
    except openai.NotFoundError as e:
        raise InvalidKeyError(f"This key works, but the model '{model}' wasn't found.") from e
    except openai.APIConnectionError as e:
        raise ProviderUnavailableError("Could not reach OpenAI to check the key.") from e
    except openai.APIStatusError as e:
        raise ProviderUnavailableError(f"OpenAI returned an error ({e.status_code}) while checking the key.") from e


def now() -> datetime:
    return datetime.now(UTC)
