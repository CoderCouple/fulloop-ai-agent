"""Admin cost dashboard: who may see it, and the aggregates after a real (fake-provider) interview."""

from __future__ import annotations

import time
from datetime import UTC, datetime

import httpx
import jwt
import pytest
from asgi_lifespan import LifespanManager

from app import pricing
from app.config import Settings
from app.main import create_app

from .conftest import parse_sse

SECRET = "x" * 40
SB = "http://sb.test"


def make_settings(tmp_path, **kw) -> Settings:
    base = dict(
        env="test", auth_mode="none", llm_provider="fake", database_url=f"sqlite+aiosqlite:///{tmp_path}/admin.db",
        sandbox_mode="local", rate_limit_per_minute=1000, supabase_url=SB, supabase_jwt_secret=SECRET,
    )
    return Settings(**(base | kw))


def bearer(sub: str, email: str | None) -> dict:
    claims = {"sub": sub, "aud": "authenticated", "iss": f"{SB}/auth/v1", "exp": int(time.time()) + 300}
    if email:
        claims["email"] = email
    return {"Authorization": f"Bearer {jwt.encode(claims, SECRET, algorithm='HS256')}"}


@pytest.fixture
async def make_client():
    opened = []

    async def factory(settings):
        app = create_app(settings)
        manager = LifespanManager(app)
        await manager.__aenter__()
        client = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")
        opened.append((manager, client))
        return client

    yield factory
    for m, c in opened:
        await c.aclose()
        await m.__aexit__(None, None, None)


@pytest.fixture
def priced(monkeypatch):
    """Give the fake model a price so costs aren't all zero: $1 / $2 per 1M input / output tokens."""
    monkeypatch.setitem(pricing._PRICES, "fake-1", (1.0, 2.0, 0.0))


async def run_interview(client, headers=None) -> str:
    body = {"interviewType": "coding", "mode": "practice", "level": "mid", "language": "python", "numQuestions": 1}
    r = await client.post("/api/v1/sessions", json=body, headers=headers)
    assert r.status_code == 201, r.text
    sid = r.json()["id"]
    for req in ({"action": "start"}, {"content": "A hash map gives O(n)."}):
        r = await client.post(f"/api/v1/sessions/{sid}/turn", json=req, headers=headers)
        assert parse_sse(r.text)[-1][0] == "done"
    r = await client.post(f"/api/v1/sessions/{sid}/end", headers=headers)
    assert parse_sse(r.text)[-1][0] == "done"
    return sid


def test_admin_emails_parsing(tmp_path):
    assert make_settings(tmp_path).admin_emails == []
    s = make_settings(tmp_path, admin_emails=" Boss@Example.com, ,ops@example.com ")
    assert s.admin_emails == ["boss@example.com", "ops@example.com"]


async def test_non_admin_forbidden(tmp_path, make_client):
    c = await make_client(make_settings(tmp_path, auth_mode="supabase", admin_emails="boss@example.com"))
    for headers in (bearer("u-1", "someone@example.com"), bearer("u-2", None)):
        me = (await c.get("/api/v1/auth/me", headers=headers)).json()
        assert me["isAdmin"] is False
        r = await c.get("/api/v1/admin/costs", headers=headers)
        assert r.status_code == 403 and r.json()["error"]["code"] == "forbidden"
    assert (await c.get("/api/v1/admin/costs")).status_code == 401

    boss = bearer("u-boss", "BOSS@example.com")  # case-insensitive
    assert (await c.get("/api/v1/auth/me", headers=boss)).json()["isAdmin"] is True
    assert (await c.get("/api/v1/admin/costs", headers=boss)).status_code == 200


async def test_local_user_is_admin(tmp_path, make_client):
    c = await make_client(make_settings(tmp_path))
    assert (await c.get("/api/v1/auth/me")).json()["isAdmin"] is True
    r = await c.get("/api/v1/admin/costs")
    assert r.status_code == 200
    d = r.json()
    assert d["days"] == 30 and len(d["daily"]) == 30
    assert d["totals"] == {"costUsd": 0.0, "inputTokens": 0, "outputTokens": 0, "sessions": 0, "activeUsers": 0}
    assert d["byModel"] == [] and d["byAgent"] == [] and d["topUsers"] == []


async def test_aggregates_after_interviews(tmp_path, make_client, priced):
    c = await make_client(make_settings(tmp_path, auth_mode="supabase", admin_emails="boss@example.com"))
    alice, boss = bearer("u-alice", "alice@example.com"), bearer("u-boss", "boss@example.com")
    await run_interview(c, alice)
    await run_interview(c, alice)
    await run_interview(c, boss)

    sessions = [s for h in (alice, boss) for s in (await c.get("/api/v1/sessions", headers=h)).json()]
    spent = sum(s["costUsd"] for s in sessions)
    assert spent > 0

    d = (await c.get("/api/v1/admin/costs?days=7", headers=boss)).json()
    t = d["totals"]
    assert t["sessions"] == 3 and t["activeUsers"] == 2
    assert t["costUsd"] == pytest.approx(spent) and t["inputTokens"] > 0 and t["outputTokens"] > 0

    assert len(d["daily"]) == 7 and d["daily"][-1]["date"] == datetime.now(UTC).date().isoformat()
    assert d["daily"][-1]["sessions"] == 3 and d["daily"][-1]["costUsd"] == pytest.approx(spent)
    assert sum(x["sessions"] for x in d["daily"][:-1]) == 0

    [m] = d["byModel"]
    assert (m["provider"], m["model"], m["sessions"]) == ("fake", "fake-1", 3)
    assert m["costUsd"] == pytest.approx(spent) and m["calls"] > 0

    agents = {a["agent"]: a for a in d["byAgent"]}
    assert {"interviewer", "grader"} <= set(agents)
    assert agents["interviewer"]["calls"] > 0 and agents["interviewer"]["costUsd"] > 0
    # Agent costs are re-priced from tokens; with no cached tokens they add up to the session costs.
    assert sum(a["costUsd"] for a in d["byAgent"]) == pytest.approx(spent)

    users = d["topUsers"]
    assert [u["userId"] for u in users] == ["u-alice", "u-boss"]  # by cost, highest first
    assert [u["sessions"] for u in users] == [2, 1]
    assert users[0]["email"] is None and users[1]["email"] == "boss@example.com"  # only the admin's own email is known
    assert users[0]["lastActiveAt"].endswith(("Z", "+00:00"))


@pytest.mark.parametrize("days", ["0", "366", "-1", "abc"])
async def test_days_validation(tmp_path, make_client, days):
    c = await make_client(make_settings(tmp_path))
    r = await c.get(f"/api/v1/admin/costs?days={days}")
    assert r.status_code == 422 and r.json()["error"]["code"] == "invalid_request"


async def test_days_bounds_accepted(tmp_path, make_client):
    c = await make_client(make_settings(tmp_path))
    for days in (1, 365):
        d = (await c.get(f"/api/v1/admin/costs?days={days}")).json()
        assert d["days"] == days and len(d["daily"]) == days
