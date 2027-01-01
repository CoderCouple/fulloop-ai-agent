"""Bring your own key: encryption, key endpoints, resolution order and redaction."""

from __future__ import annotations

import logging

import httpx
import pytest
from asgi_lifespan import LifespanManager

from app import provider_keys as pk
from app.api import provider_keys as pk_api
from app.config import Settings
from app.llm.anthropic_provider import AnthropicProvider
from app.llm.openai_provider import OpenAIProvider
from app.main import create_app
from app.secrets_box import KeyDecryptionError, KeyEncryptionUnavailable, decrypt, encrypt, key_hint

ANTHROPIC_KEY = "sk-ant-api03-SECRETSECRETSECRET-abcd1234WXYZ"
OPENAI_KEY = "sk-proj-SECRETSECRETSECRET9876"


def make_settings(tmp_path, **kw) -> Settings:
    base = dict(
        env="test", auth_mode="none", llm_provider="fake", database_url=f"sqlite+aiosqlite:///{tmp_path}/byok.db",
        sandbox_mode="local", rate_limit_per_minute=1000, anthropic_api_key=None, openai_api_key=None, openai_model=None,
        key_encryption_secret="test-secret-" + "x" * 32,
    )
    return Settings(**(base | kw))


@pytest.fixture
def accept_keys(monkeypatch):
    """Validation passes unless the key contains BAD; records what was validated."""
    seen: list[tuple[str, str, str | None]] = []

    async def fake_validate(provider, api_key, model):
        seen.append((provider, api_key, model))
        if "BAD" in api_key:
            raise pk.InvalidKeyError("Anthropic rejected this key. Check it and try again.")

    monkeypatch.setattr(pk_api, "validate_key", fake_validate)
    return seen


async def _client(settings):
    app = create_app(settings)
    manager = LifespanManager(app)
    await manager.__aenter__()
    client = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")
    return manager, client


@pytest.fixture
async def make_client():
    opened = []

    async def factory(settings):
        m, c = await _client(settings)
        opened.append((m, c))
        return c

    yield factory
    for m, c in opened:
        await c.aclose()
        await m.__aexit__(None, None, None)


# ---- crypto ----


def test_encrypt_round_trip_and_binding(tmp_path):
    s = make_settings(tmp_path)
    token = encrypt(s, "u1", "anthropic", ANTHROPIC_KEY)
    assert token.startswith("v1:") and ANTHROPIC_KEY not in token
    assert decrypt(s, "u1", "anthropic", token) == ANTHROPIC_KEY
    assert encrypt(s, "u1", "anthropic", ANTHROPIC_KEY) != token  # fresh nonce each time
    with pytest.raises(KeyDecryptionError):
        decrypt(s, "u2", "anthropic", token)  # another user's row
    with pytest.raises(KeyDecryptionError):
        decrypt(s, "u1", "openai", token)  # another provider
    tampered = token[:-4] + ("AAAA" if not token.endswith("AAAA") else "BBBB")
    with pytest.raises(KeyDecryptionError):
        decrypt(s, "u1", "anthropic", tampered)
    with pytest.raises(KeyDecryptionError):
        decrypt(make_settings(tmp_path, key_encryption_secret="another-secret-" + "y" * 30), "u1", "anthropic", token)


def test_production_requires_secret(tmp_path):
    with pytest.raises(KeyEncryptionUnavailable):
        encrypt(make_settings(tmp_path, env="production", key_encryption_secret=None), "u1", "anthropic", ANTHROPIC_KEY)


def test_key_hint():
    assert key_hint(ANTHROPIC_KEY) == "sk-ant-…WXYZ"
    assert key_hint(OPENAI_KEY) == "sk-proj-…9876"
    assert key_hint("abcdefghij1234") == "…1234"


# ---- endpoints ----


async def test_put_get_test_delete_never_returns_key(tmp_path, make_client, accept_keys, caplog):
    c = await make_client(make_settings(tmp_path))
    caplog.set_level(logging.DEBUG)

    r = await c.put("/api/v1/provider-keys/anthropic", json={"apiKey": f"  {ANTHROPIC_KEY}  ", "model": "claude-opus-5-5"})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["keyHint"] == "sk-ant-…WXYZ" and body["model"] == "claude-opus-5-5" and body["lastVerifiedAt"]
    assert accept_keys[-1] == ("anthropic", ANTHROPIC_KEY, "claude-opus-5-5")  # stripped before validation
    assert ANTHROPIC_KEY not in r.text

    listing = await c.get("/api/v1/provider-keys")
    assert [k["provider"] for k in listing.json()] == ["anthropic"] and ANTHROPIC_KEY not in listing.text

    providers = {p["name"]: p for p in (await c.get("/api/v1/providers")).json()}
    assert providers["anthropic"]["configured"] is True
    assert providers["anthropic"]["source"] == "user" and providers["anthropic"]["keyHint"] == "sk-ant-…WXYZ"
    assert providers["openai"]["configured"] is False and providers["openai"]["source"] is None

    t = await c.post("/api/v1/provider-keys/anthropic/test")
    assert t.json() == {"ok": True, "message": "Anthropic Claude key works."}

    assert (await c.delete("/api/v1/provider-keys/anthropic")).status_code == 204
    assert (await c.get("/api/v1/provider-keys")).json() == []
    assert ANTHROPIC_KEY not in caplog.text


async def test_put_rejects_bad_and_unsupported(tmp_path, make_client, accept_keys):
    c = await make_client(make_settings(tmp_path))
    r = await c.put("/api/v1/provider-keys/anthropic", json={"apiKey": "sk-ant-BAD-key-1234567"})
    assert r.status_code == 400 and r.json()["error"]["code"] == "invalid_key"
    assert (await c.get("/api/v1/provider-keys")).json() == []  # nothing stored
    r = await c.put("/api/v1/provider-keys/fake", json={"apiKey": "x" * 20})
    assert r.status_code == 400 and r.json()["error"]["code"] == "unsupported_provider"
    r = await c.put("/api/v1/provider-keys/openai", json={"apiKey": OPENAI_KEY})
    assert r.status_code == 400 and r.json()["error"]["code"] == "model_required"
    r = await c.put("/api/v1/provider-keys/anthropic", json={"apiKey": "short"})
    assert r.status_code == 422


async def test_user_keys_disabled(tmp_path, make_client, accept_keys):
    c = await make_client(make_settings(tmp_path, allow_user_keys=False))
    r = await c.put("/api/v1/provider-keys/anthropic", json={"apiKey": ANTHROPIC_KEY})
    assert r.status_code == 403
    assert (await c.get("/api/v1/config")).json()["allowUserKeys"] is False


# ---- resolution order ----


async def test_session_create_requires_key(tmp_path, make_client, accept_keys):
    c = await make_client(make_settings(tmp_path))
    r = await c.post("/api/v1/sessions", json={"interviewType": "coding", "provider": "anthropic"})
    assert r.status_code == 400
    err = r.json()["error"]
    assert err["code"] == "provider_key_required" and "Settings" in err["message"]

    await c.put("/api/v1/provider-keys/anthropic", json={"apiKey": ANTHROPIC_KEY, "model": "claude-sonnet-5-5"})
    r = await c.post("/api/v1/sessions", json={"interviewType": "coding", "provider": "anthropic"})
    assert r.status_code == 201
    detail = (await c.get(f"/api/v1/sessions/{r.json()['id']}")).json()
    assert detail["provider"] == "anthropic" and detail["model"] == "claude-sonnet-5-5"  # user's chosen model


async def test_resolve_order(tmp_path, make_client, accept_keys):
    from app.db import Database

    s = make_settings(tmp_path, anthropic_api_key="sk-ant-SERVERKEY-0000000000")
    db = Database(s.database_url)
    await db.init()
    async with db.sessionmaker() as dbs:
        # no user key → server key
        p = await pk.resolve_provider(dbs, s, "u1", "anthropic")
        assert isinstance(p, AnthropicProvider) and p.client.api_key == "sk-ant-SERVERKEY-0000000000"
        # user key wins
        from app.db import ProviderKey

        dbs.add(ProviderKey(user_id="u1", provider="anthropic", encrypted_key=encrypt(s, "u1", "anthropic", ANTHROPIC_KEY), key_hint="h", model=None))
        await dbs.commit()
        p = await pk.resolve_provider(dbs, s, "u1", "anthropic")
        assert p.client.api_key == ANTHROPIC_KEY
        # another user without a key still gets the server key
        assert (await pk.resolve_provider(dbs, s, "u2", "anthropic")).client.api_key == "sk-ant-SERVERKEY-0000000000"
        # server keys disabled → BYOK required
        strict = s.model_copy(update={"allow_server_keys": False})
        with pytest.raises(pk.ProviderKeyRequired):
            await pk.resolve_provider(dbs, strict, "u2", "anthropic")
        assert (await pk.resolve_provider(dbs, strict, "u1", "anthropic")).client.api_key == ANTHROPIC_KEY
        # OpenAI user key with its own model
        dbs.add(ProviderKey(user_id="u1", provider="openai", encrypted_key=encrypt(s, "u1", "openai", OPENAI_KEY), key_hint="h", model="gpt-x"))
        await dbs.commit()
        o = await pk.resolve_provider(dbs, s, "u1", "openai")
        assert isinstance(o, OpenAIProvider) and o.model == "gpt-x" and o.client.api_key == OPENAI_KEY
        # fake provider unaffected
        assert (await pk.resolve_provider(dbs, s, "u9", "fake")).model == "fake-1"
    await db.close()


def test_log_redaction_filter():
    from app.main import RedactKeysFilter

    rec = logging.LogRecord("x", logging.INFO, __file__, 1, "using key %s", (ANTHROPIC_KEY,), None)
    RedactKeysFilter().filter(rec)
    assert ANTHROPIC_KEY not in rec.getMessage() and "sk-ant-[redacted]" in rec.getMessage()


def test_migrations_upgrade_sqlite(tmp_path):
    import sqlalchemy as sa

    from app.migrate import alembic_config
    from alembic import command

    url = f"sqlite:///{tmp_path}/mig.db"
    engine = sa.create_engine(url)
    with engine.begin() as conn:
        cfg = alembic_config()
        cfg.attributes["connection"] = conn
        command.upgrade(cfg, "head")
        cols = {c["name"] for c in sa.inspect(conn).get_columns("interview_provider_keys")}
        usage_cols = {c["name"] for c in sa.inspect(conn).get_columns("interview_server_key_usage")}
    assert {"user_id", "provider", "encrypted_key", "key_hint", "model", "last_verified_at"} <= cols
    assert {"user_id", "sessions_used", "updated_at"} <= usage_cols


# ---- free interviews on the server's key ----


async def test_free_session_allowance(tmp_path, make_client, accept_keys, monkeypatch):
    import app.api.meta as meta_api
    import app.api.sessions as sessions_api

    s = make_settings(tmp_path, anthropic_api_key="sk-ant-SERVERKEY-0000000000", server_key_free_sessions=1)
    # AUTH_MODE=none makes the local user an admin (exempt), so check the limit with admins turned off.
    for mod in (sessions_api, meta_api):
        monkeypatch.setattr(mod, "is_admin", lambda user, settings: False)
    c = await make_client(s)
    info = {p["name"]: p for p in (await c.get("/api/v1/providers")).json()}["anthropic"]
    assert info["source"] == "server" and info["configured"] and info["freeSessionsLeft"] == 1

    r = await c.post("/api/v1/sessions", json={"interviewType": "coding", "provider": "anthropic"})
    assert r.status_code == 201
    first = r.json()["id"]

    info = {p["name"]: p for p in (await c.get("/api/v1/providers")).json()}["anthropic"]
    assert info["freeSessionsLeft"] == 0 and not info["configured"] and "free interview" in info["note"]

    r = await c.post("/api/v1/sessions", json={"interviewType": "coding", "provider": "anthropic"})
    assert r.status_code == 400
    err = r.json()["error"]
    assert err["code"] == "provider_key_required" and "free interview" in err["message"]

    # Deleting the interview doesn't give the free one back.
    assert (await c.delete(f"/api/v1/sessions/{first}")).status_code in (200, 204)
    r = await c.post("/api/v1/sessions", json={"interviewType": "coding", "provider": "anthropic"})
    assert r.status_code == 400

    # With their own key they can keep going.
    await c.put("/api/v1/provider-keys/anthropic", json={"apiKey": ANTHROPIC_KEY})
    r = await c.post("/api/v1/sessions", json={"interviewType": "coding", "provider": "anthropic"})
    assert r.status_code == 201


async def test_user_key_session_never_falls_back_to_server(tmp_path):
    from types import SimpleNamespace

    s = make_settings(tmp_path, anthropic_api_key="sk-ant-SERVERKEY-0000000000", server_key_free_sessions=1)
    assert pk.server_key_allowed(s, SimpleNamespace(flags={"key_source": "server"}))
    assert pk.server_key_allowed(s, SimpleNamespace(flags={}))  # interviews from before the limit
    assert not pk.server_key_allowed(s, SimpleNamespace(flags={"key_source": "user"}))
    unlimited = s.model_copy(update={"server_key_free_sessions": None})
    assert pk.server_key_allowed(unlimited, SimpleNamespace(flags={"key_source": "user"}))


async def test_admins_are_exempt_from_free_allowance(tmp_path, make_client, accept_keys):
    # AUTH_MODE=none: the local user is an admin.
    c = await make_client(make_settings(tmp_path, anthropic_api_key="sk-ant-SERVERKEY-0000000000", server_key_free_sessions=1))
    for _ in range(2):
        r = await c.post("/api/v1/sessions", json={"interviewType": "coding", "provider": "anthropic"})
        assert r.status_code == 201
    info = {p["name"]: p for p in (await c.get("/api/v1/providers")).json()}["anthropic"]
    assert info["configured"] and info["freeSessionsLeft"] is None
