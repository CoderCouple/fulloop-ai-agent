"""Supabase Auth: verify access tokens and expose the current user."""

from __future__ import annotations

import asyncio
import logging
import time
from dataclasses import dataclass
from typing import Annotated, Any

import httpx
import jwt
from fastapi import Depends, Header, HTTPException, Request

from .config import Settings, get_settings

log = logging.getLogger(__name__)

LOCAL_USER_ID = "local-dev"
_JWKS_TTL_S = 600


@dataclass(frozen=True)
class CurrentUser:
    id: str
    email: str | None = None


class JWKSCache:
    def __init__(self, url: str):
        self.url = url
        self._keys: dict[str, Any] = {}
        self._fetched_at = 0.0
        self._lock = asyncio.Lock()

    async def _refresh(self) -> None:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(self.url)
            resp.raise_for_status()
        self._keys = {k["kid"]: jwt.PyJWK(k) for k in resp.json().get("keys", []) if "kid" in k}
        self._fetched_at = time.monotonic()

    async def get(self, kid: str) -> Any:
        async with self._lock:
            stale = time.monotonic() - self._fetched_at > _JWKS_TTL_S
            if stale or kid not in self._keys:  # unknown kid → refetch once (key rotation)
                await self._refresh()
        key = self._keys.get(kid)
        if key is None:
            raise jwt.InvalidKeyError("unknown signing key")
        return key


_jwks: JWKSCache | None = None


def _jwks_for(settings: Settings) -> JWKSCache:
    global _jwks
    url = f"{settings.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    if _jwks is None or _jwks.url != url:
        _jwks = JWKSCache(url)
    return _jwks


async def verify_token(token: str, settings: Settings) -> CurrentUser:
    try:
        header = jwt.get_unverified_header(token)
        alg = header.get("alg", "")
        options = {"require": ["exp", "sub", "aud"]}
        issuer = f"{settings.supabase_url.rstrip('/')}/auth/v1"
        if alg == "HS256":
            if not settings.supabase_jwt_secret:
                raise jwt.InvalidTokenError("HS256 token but SUPABASE_JWT_SECRET is not set")
            key: Any = settings.supabase_jwt_secret
        elif alg in ("ES256", "RS256"):
            key = (await _jwks_for(settings).get(header.get("kid", ""))).key
        else:
            raise jwt.InvalidTokenError(f"unsupported alg {alg!r}")
        claims = jwt.decode(
            token, key, algorithms=[alg], audience=settings.supabase_jwt_audience, issuer=issuer, options=options
        )
    except (jwt.PyJWTError, httpx.HTTPError) as e:
        log.info("token rejected: %s", e)
        raise HTTPException(status_code=401, detail={"code": "unauthorized", "message": "Invalid or expired session."}) from e
    return CurrentUser(id=claims["sub"], email=claims.get("email"))


async def current_user(
    request: Request,
    settings: Annotated[Settings, Depends(get_settings)],
    authorization: Annotated[str | None, Header()] = None,
) -> CurrentUser:
    if settings.auth_mode == "none":
        return CurrentUser(id=LOCAL_USER_ID, email=None)
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail={"code": "unauthorized", "message": "Sign in required."})
    user = await verify_token(authorization.split(" ", 1)[1].strip(), settings)
    request.state.user_id = user.id
    return user


User = Annotated[CurrentUser, Depends(current_user)]


def is_admin(user: CurrentUser, settings: Settings) -> bool:
    """Admins see usage and cost across every user. The local user (AUTH_MODE=none) is always one."""
    if settings.auth_mode == "none":
        return True
    return bool(user.email) and user.email.lower() in settings.admin_emails
