"""Migrations, OpenAPI ids, bulk delete, presets, drills, image attachments, STAR and follow-ups."""

from __future__ import annotations

import base64
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

import httpx
import pytest
from alembic import command
from asgi_lifespan import LifespanManager
from sqlalchemy import update

from app.db import InterviewSession
from app.drills import compute_drills
from app.llm.anthropic_provider import AnthropicProvider
from app.llm.base import AgentMessage
from app.llm.openai_provider import OpenAIProvider
from app.main import create_app
from app.migrate import alembic_config
from app.rubrics import dimension_names

from .conftest import parse_sse

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
PNG_B64 = base64.b64encode(PNG).decode()


@pytest.fixture
async def app_client(settings):
    app = create_app(settings)
    async with LifespanManager(app):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
            yield app, c


async def start(client, **kw) -> str:
    body = {"interviewType": "coding", "mode": "practice", "level": "mid", "language": "python", "numQuestions": 2} | kw
    r = await client.post("/api/v1/sessions", json=body)
    assert r.status_code == 201, r.text
    sid = r.json()["id"]
    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"action": "start"})
    assert parse_sse(r.text)[-1][0] == "done", r.text
    return sid


async def answer(client, sid: str, text: str = "Answer.", **extra) -> list:
    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"content": text} | extra)
    assert r.status_code == 200, r.text
    return parse_sse(r.text)


async def detail(client, sid: str) -> dict:
    return (await client.get(f"/api/v1/sessions/{sid}")).json()


# ---- migrations & OpenAPI ----


def test_migrations_upgrade_check_downgrade(tmp_path):
    cfg = alembic_config(f"sqlite+aiosqlite:///{tmp_path}/m.db")
    command.upgrade(cfg, "head")
    command.check(cfg)  # raises if models and migrations drift apart
    command.downgrade(cfg, "base")


def test_openapi_operation_ids_are_readable(settings):
    ops = {op["operationId"] for path in create_app(settings).openapi()["paths"].values() for op in path.values()}
    assert {"list_sessions", "create_session", "get_session", "delete_all_sessions", "list_presets", "get_drills", "get_attachment", "session_turn"} <= ops


# ---- bulk delete ----


async def test_delete_all_sessions(client):
    await client.post("/api/v1/sessions", json={"interviewType": "coding"})
    await client.post("/api/v1/sessions", json={"interviewType": "system_design"})
    assert len((await client.get("/api/v1/sessions")).json()) == 2
    assert (await client.delete("/api/v1/sessions")).status_code == 204
    assert (await client.get("/api/v1/sessions")).json() == []


# ---- presets ----


async def test_presets_apply_defaults_and_style(app_client):
    app, client = app_client
    presets = (await client.get("/api/v1/presets")).json()
    ids = {p["id"] for p in presets}
    assert {"big-tech-coding", "staff-system-design", "new-grad"} <= ids and len(presets) >= 6
    assert {"id", "label", "description", "interviewTypes", "level", "focus", "numQuestions", "timeLimitMin", "style"} <= set(presets[0])

    r = await client.post("/api/v1/sessions", json={"interviewType": "system_design", "presetId": "staff-system-design", "timeLimitMin": 30})
    sid = r.json()["id"]
    s = await detail(client, sid)
    assert s["presetId"] == "staff-system-design" and s["level"] == "staff"
    assert s["timeLimitMin"] == 30  # explicitly set field wins over the preset
    await client.post(f"/api/v1/sessions/{sid}/turn", json={"action": "start"})
    async with app.state.db.sessionmaker() as dbs:
        row = await dbs.get(InterviewSession, sid)
        assert "# Interview style" in row.system_prompt and "staff-level design round" in row.system_prompt

    bad = await client.post("/api/v1/sessions", json={"interviewType": "coding", "presetId": "nope"})
    assert bad.status_code == 400 and bad.json()["error"]["code"] == "unknown_preset"
    mismatch = await client.post("/api/v1/sessions", json={"interviewType": "coding", "presetId": "staff-system-design"})
    assert mismatch.json()["error"]["code"] == "preset_mismatch"


# ---- drills ----


def test_compute_drills_ranks_weak_topics():
    now = datetime.now(UTC)
    rows = [
        SimpleNamespace(
            interview_type="coding", level="senior", created_at=now - timedelta(days=d), ended_at=None,
            report={
                "overall_score": 6.0,
                "dimensions": [{"name": "optimization", "score": 5.0 + d}, {"name": "communication", "score": 8.0}],
                "study_plan": [{"topic": "Sweep-line techniques", "why": "x"}],
            },
        )
        for d in (0, 1)
    ]
    drills = compute_drills(rows)
    top = drills.weak_topics[0]
    assert top.dimension == "optimization" and top.occurrences == 2 and top.avg_score == 5.5
    assert all(t.dimension != "communication" for t in drills.weak_topics)
    assert any(t.topic == "Sweep-line techniques" and t.occurrences == 2 for t in drills.weak_topics)
    s = drills.suggestions[0]
    assert s.num_questions == 1 and s.time_limit_min == 20 and s.level == "senior" and s.interview_type == "coding"
    sweep = next(x for x in drills.suggestions if x.focus == "Sweep-line techniques")
    assert sweep.question_id is not None  # matched a bank question by topic


async def test_drills_endpoint(client):
    sid = await start(client)
    await answer(client, sid)
    await client.post(f"/api/v1/sessions/{sid}/end")
    d = (await client.get("/api/v1/drills")).json()
    assert set(d) == {"weakTopics", "suggestions"}
    assert d["weakTopics"] and {"topic", "dimension", "interviewType", "avgScore", "occurrences", "lastSeen"} <= set(d["weakTopics"][0])
    assert {"title", "reason", "interviewType", "focus", "level", "questionId", "numQuestions", "timeLimitMin"} <= set(d["suggestions"][0])


# ---- attachments ----


async def test_image_attachment_roundtrip(client):
    sid = await start(client, interviewType="system_design", numQuestions=1)
    events = await answer(client, sid, "Here's my design.", attachments=[{"type": "image", "mediaType": "image/png", "dataBase64": PNG_B64}])
    assert events[-1][0] == "done"
    msgs = (await detail(client, sid))["messages"]
    mine = [m for m in msgs if m["role"] == "user"]
    assert mine[-1]["hasAttachment"] and mine[-1]["content"].endswith("[diagram attached]")
    img = await client.get(f"/api/v1/sessions/{sid}/attachments/{mine[-1]['id']}/0")
    assert img.status_code == 200 and img.headers["content-type"] == "image/png" and img.content == PNG
    assert (await client.get(f"/api/v1/sessions/{sid}/attachments/{mine[-1]['id']}/1")).status_code == 404

    # image with no text is allowed
    assert (await answer(client, sid, "", attachments=[{"mediaType": "image/png", "dataBase64": PNG_B64}]))[-1][0] == "done"


async def test_bad_attachments_rejected(client):
    sid = await start(client, interviewType="system_design", numQuestions=1)
    wrong_type = await client.post(f"/api/v1/sessions/{sid}/turn", json={"content": "x", "attachments": [{"mediaType": "image/jpeg", "dataBase64": PNG_B64}]})
    assert wrong_type.status_code == 400 and wrong_type.json()["error"]["code"] == "bad_attachment"
    big = base64.b64encode(b"\x89PNG\r\n\x1a\n" + b"\x00" * (2_700_000)).decode()
    too_big = await client.post(f"/api/v1/sessions/{sid}/turn", json={"content": "x", "attachments": [{"mediaType": "image/png", "dataBase64": big}]})
    assert too_big.status_code in (400, 422)
    three = [{"mediaType": "image/png", "dataBase64": PNG_B64}] * 3
    assert (await client.post(f"/api/v1/sessions/{sid}/turn", json={"content": "x", "attachments": three})).status_code == 422


def test_providers_send_images():
    msg = AgentMessage(role="user", content="see diagram", images=[{"media_type": "image/png", "data": PNG_B64}])
    a = AnthropicProvider.__new__(AnthropicProvider)._messages([msg])[0]["content"]
    assert a[0] == {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": PNG_B64}} and a[1]["type"] == "text"
    o = OpenAIProvider.__new__(OpenAIProvider)._messages("sys", [msg])[1]["content"]
    assert o[0] == {"type": "text", "text": "see diagram"} and o[1]["image_url"]["url"].startswith("data:image/png;base64,")


# ---- STAR ----


def test_star_dimension_in_rubric():
    assert "starStructure" in dimension_names("resume_jd")
    assert "starStructure" not in dimension_names("coding")


async def test_star_in_coach_notes_and_report(client):
    sid = await start(client, interviewType="resume_jd", resumeText="Led a Kafka migration.", jdText="Senior data engineer", numQuestions=2)
    await answer(client, sid, "We migrated payments to Kafka.")
    s = await detail(client, sid)
    star = s["coachNotes"][0]["star"]
    assert star == {"situation": True, "task": True, "action": True, "result": False, "note": star["note"]}
    await client.post(f"/api/v1/sessions/{sid}/end")
    rep = (await detail(client, sid))["report"]
    q = rep["questionWiseScores"][0]
    assert q["star"]["situation"] is True and len(q["followUps"]) == 2
    assert {"question", "answerSummary", "assessment"} <= set(q["followUps"][0])
    assert any(d["name"] == "starStructure" for d in rep["dimensions"])


async def test_no_star_for_coding(client):
    sid = await start(client)
    await answer(client, sid)
    s = await detail(client, sid)
    assert s["coachNotes"][0]["star"] is None
    assert s["progress"]["followUpsRequired"] is None
    await client.post(f"/api/v1/sessions/{sid}/end")
    q = (await detail(client, sid))["report"]["questionWiseScores"][0]
    assert q["star"] is None and q["followUps"] == []


# ---- follow-ups (resume_jd) ----


async def test_resume_jd_requires_follow_ups_before_advancing(client):
    sid = await start(client, interviewType="resume_jd", mode="mock", resumeText="Kafka at Acme.", numQuestions=3)
    s = await detail(client, sid)
    assert s["progress"]["current"] == 1 and s["progress"]["followUps"] == 0 and s["progress"]["followUpsRequired"] == 2

    events = await answer(client, sid, "Main answer.")  # fake interviewer tries to advance → refused
    assert any(e == "progress" and d["followUps"] == 0 for e, d in events)
    assert (await detail(client, sid))["progress"]["current"] == 1

    await answer(client, sid, "First follow-up answer.")
    p = (await detail(client, sid))["progress"]
    assert p["current"] == 1 and p["followUps"] == 1

    await answer(client, sid, "Second follow-up answer.")  # 2 follow-ups done → advance allowed
    p = (await detail(client, sid))["progress"]
    assert p["current"] == 2 and p["followUps"] == 0


async def test_skip_bypasses_follow_up_guard(client):
    sid = await start(client, interviewType="resume_jd", mode="mock", resumeText="Kafka at Acme.", numQuestions=3)
    await answer(client, sid, "Main answer.")
    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"action": "skip"})
    assert parse_sse(r.text)[-1][0] == "done"
    assert (await detail(client, sid))["progress"]["current"] == 2


async def test_short_time_bypasses_follow_up_guard(app_client):
    app, client = app_client
    sid = await start(client, interviewType="resume_jd", mode="mock", resumeText="Kafka at Acme.", numQuestions=3, timeLimitMin=10)
    async with app.state.db.sessionmaker() as dbs:  # pretend 7 minutes have passed (3 left)
        await dbs.execute(update(InterviewSession).where(InterviewSession.id == sid).values(started_at=datetime.now(UTC) - timedelta(minutes=7)))
        await dbs.commit()
    await answer(client, sid, "Main answer.")
    assert (await detail(client, sid))["progress"]["current"] == 2
