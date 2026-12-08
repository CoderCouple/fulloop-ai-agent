"""Bring your own key: store, test and remove a user's Claude / OpenAI API keys.

Keys are validated with a read-only API call, encrypted at rest, and never returned or logged.
"""

from __future__ import annotations

from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException, Response

from ..auth import User
from ..db import ProviderKey as ProviderKeyRow
from ..llm.base import LLMError
from ..provider_keys import KEY_PROVIDERS, InvalidKeyError, label, user_key_row, validate_key
from ..schemas import ProviderKey, ProviderKeyIn, ProviderKeyTestResult
from ..secrets_box import KeyDecryptionError, KeyEncryptionUnavailable, decrypt, encrypt, key_hint
from .deps import DBS, RateLimited, SettingsDep

router = APIRouter(prefix="/provider-keys")


def _aware(dt: datetime | None) -> datetime | None:
    return dt.replace(tzinfo=UTC) if dt is not None and dt.tzinfo is None else dt


def _out(row: ProviderKeyRow) -> ProviderKey:
    return ProviderKey(
        provider=row.provider, label=label(row.provider), key_hint=row.key_hint, model=row.model,
        created_at=_aware(row.created_at), updated_at=_aware(row.updated_at), last_verified_at=_aware(row.last_verified_at),
    )


def _check(provider: str, settings) -> None:
    if not settings.allow_user_keys:
        raise HTTPException(403, detail={"code": "user_keys_disabled", "message": "This server doesn't accept personal API keys."})
    if provider not in KEY_PROVIDERS:
        raise HTTPException(400, detail={"code": "unsupported_provider", "message": f"'{provider}' doesn't support personal API keys."})


def _llm_http(e: LLMError) -> HTTPException:
    if isinstance(e, InvalidKeyError):
        return HTTPException(400, detail={"code": "invalid_key", "message": e.message})
    return HTTPException(503, detail={"code": "provider_unavailable", "message": e.message})


def _unavailable() -> HTTPException:
    return HTTPException(503, detail={"code": "keys_unavailable", "message": "Personal API keys aren't available on this server right now."})


@router.get("", response_model=list[ProviderKey])
async def list_provider_keys(user: User, dbs: DBS, settings: SettingsDep) -> list[ProviderKey]:
    if not settings.allow_user_keys:
        return []
    from sqlalchemy import select

    rows = await dbs.scalars(select(ProviderKeyRow).where(ProviderKeyRow.user_id == user.id).order_by(ProviderKeyRow.provider))
    return [_out(r) for r in rows]


@router.put("/{provider}", response_model=ProviderKey, dependencies=[RateLimited])
async def put_provider_key(provider: str, body: ProviderKeyIn, user: User, dbs: DBS, settings: SettingsDep) -> ProviderKey:
    _check(provider, settings)
    api_key = body.api_key.strip()
    model = (body.model or "").strip() or None
    if provider == "openai" and not (model or settings.openai_model):
        raise HTTPException(400, detail={"code": "model_required", "message": "Enter the OpenAI model id to use with this key."})
    try:
        await validate_key(provider, api_key, model)
        token = encrypt(settings, user.id, provider, api_key)
    except LLMError as e:
        raise _llm_http(e) from e
    except KeyEncryptionUnavailable as e:
        raise _unavailable() from e
    now = datetime.now(UTC)
    row = await user_key_row(dbs, user.id, provider)
    if row is None:
        row = ProviderKeyRow(user_id=user.id, provider=provider, created_at=now)
        dbs.add(row)
    row.encrypted_key, row.key_hint, row.model, row.updated_at, row.last_verified_at = token, key_hint(api_key), model, now, now
    await dbs.commit()
    return _out(row)


@router.post("/{provider}/test", response_model=ProviderKeyTestResult, dependencies=[RateLimited])
async def test_provider_key(provider: str, user: User, dbs: DBS, settings: SettingsDep) -> ProviderKeyTestResult:
    _check(provider, settings)
    row = await user_key_row(dbs, user.id, provider)
    if row is None:
        raise HTTPException(404, detail={"code": "not_found", "message": f"No {label(provider)} key saved."})
    try:
        await validate_key(provider, decrypt(settings, user.id, provider, row.encrypted_key), row.model)
    except KeyEncryptionUnavailable as e:
        raise _unavailable() from e
    except KeyDecryptionError:
        return ProviderKeyTestResult(ok=False, message="The saved key can't be read anymore. Add it again.")
    except LLMError as e:
        return ProviderKeyTestResult(ok=False, message=e.message)
    row.last_verified_at = datetime.now(UTC)
    await dbs.commit()
    return ProviderKeyTestResult(ok=True, message=f"{label(provider)} key works.")


@router.delete("/{provider}", status_code=204)
async def delete_provider_key(provider: str, user: User, dbs: DBS, settings: SettingsDep) -> Response:
    _check(provider, settings)
    row = await user_key_row(dbs, user.id, provider)
    if row is not None:
        await dbs.delete(row)
        await dbs.commit()
    return Response(status_code=204)
