"""Provider registry: built-in adapters register with a decorator; extras load from config."""

from __future__ import annotations

import importlib
import logging
from collections.abc import Callable

from ..config import Settings
from .base import LLMProvider, ProviderUnavailableError

log = logging.getLogger(__name__)

ProviderFactory = type  # an LLMProvider class with classmethods `configured`/`default_model`

_REGISTRY: dict[str, ProviderFactory] = {}
_builtins_loaded = False


def register_provider(name: str) -> Callable[[ProviderFactory], ProviderFactory]:
    def deco(cls: ProviderFactory) -> ProviderFactory:
        cls.name = name
        _REGISTRY[name] = cls
        return cls

    return deco


def _load_builtins() -> None:
    # Importing registers them. Vendor SDKs are imported lazily inside each adapter.
    global _builtins_loaded
    from . import anthropic_provider, fake_provider, openai_provider  # noqa: F401

    _builtins_loaded = True


def load_extra_providers(spec: str) -> None:
    for entry in filter(None, (s.strip() for s in spec.split(","))):
        module, _, attr = entry.partition(":")
        cls = getattr(importlib.import_module(module), attr)
        _REGISTRY[getattr(cls, "name", attr.lower())] = cls
        log.info("registered extra provider %s", entry)


def all_providers() -> dict[str, ProviderFactory]:
    if not _builtins_loaded:
        _load_builtins()
    return dict(_REGISTRY)


def get_provider(
    name: str, settings: Settings, model: str | None = None, api_key: str | None = None, base_url: str | None = None
) -> LLMProvider:
    """Build a provider. With `api_key` (a user's own key) the server's configuration isn't required."""
    cls = all_providers().get(name)
    if cls is None:
        raise ProviderUnavailableError(f"Unknown LLM provider '{name}'.")
    if api_key is None and not cls.configured(settings):
        raise ProviderUnavailableError(
            f"Provider '{name}' is not configured. Set its API key/model in the backend environment."
        )
    if api_key is None and base_url is None:
        return cls(settings, model=model)
    return cls(settings, model=model, api_key=api_key, base_url=base_url)
