"""Encryption at rest for user-supplied provider API keys (AES-256-GCM).

Format: "v1:" + base64(nonce[12] | ciphertext+tag). The associated data binds each ciphertext to
its user and provider, so a stored value can't be copied onto another user's or provider's row.
"""

from __future__ import annotations

import base64
import logging
import os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

from .config import Settings

log = logging.getLogger(__name__)

_VERSION = "v1:"
_DEV_SECRET = "fulloop-dev-only-key-encryption-secret-do-not-use-in-production"
_INFO = b"fulloop/provider-keys/v1"


class KeyEncryptionUnavailable(Exception):
    """BYOK can't be used: no encryption secret configured in production."""


class KeyDecryptionError(Exception):
    """A stored key couldn't be decrypted (wrong secret, tampering or wrong owner)."""


_warned = False


def _aesgcm(settings: Settings) -> AESGCM:
    global _warned
    secret = settings.key_encryption_secret
    if not secret:
        if settings.env == "production":
            raise KeyEncryptionUnavailable("KEY_ENCRYPTION_SECRET is not set; user API keys are disabled.")
        if not _warned:
            log.warning("KEY_ENCRYPTION_SECRET is not set; using a development-only secret for stored API keys")
            _warned = True
        secret = _DEV_SECRET
    key = HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=_INFO).derive(secret.encode())
    return AESGCM(key)


def _ad(user_id: str, provider: str) -> bytes:
    return f"{user_id}:{provider}".encode()


def encrypt(settings: Settings, user_id: str, provider: str, plaintext: str) -> str:
    nonce = os.urandom(12)
    ct = _aesgcm(settings).encrypt(nonce, plaintext.encode(), _ad(user_id, provider))
    return _VERSION + base64.b64encode(nonce + ct).decode()


def decrypt(settings: Settings, user_id: str, provider: str, token: str) -> str:
    if not token.startswith(_VERSION):
        raise KeyDecryptionError("unknown key format")
    try:
        raw = base64.b64decode(token[len(_VERSION):], validate=True)
        return _aesgcm(settings).decrypt(raw[:12], raw[12:], _ad(user_id, provider)).decode()
    except (InvalidTag, ValueError) as e:
        raise KeyDecryptionError("stored key could not be decrypted") from e


def key_hint(api_key: str) -> str:
    """A safe display hint: known prefix + last 4 characters (e.g. "sk-ant-…a1b2")."""
    prefix = next((p for p in ("sk-ant-", "sk-proj-", "sk-") if api_key.startswith(p)), "")
    return f"{prefix}…{api_key[-4:]}"
