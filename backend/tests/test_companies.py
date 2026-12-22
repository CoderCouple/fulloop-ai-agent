"""Company-specific interview sets: catalogue, session creation, validation and prompt guidance."""

from __future__ import annotations

import httpx
import pytest
from asgi_lifespan import LifespanManager

from app.agents import planner
from app.companies import COMPANIES, company_guidance
from app.db import InterviewSession
from app.main import create_app
from app.question_bank import QUESTIONS

from .conftest import parse_sse


@pytest.fixture
async def app_client(settings):
    app = create_app(settings)
    async with LifespanManager(app):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
            yield app, c


async def _start(client, sid: str) -> None:
    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"action": "start"})
    assert parse_sse(r.text)[-1][0] == "done", r.text


def test_catalogue_is_consistent():
    expected = {"google", "meta", "amazon", "microsoft", "apple", "netflix", "stripe", "uber", "airbnb", "startup"}
    assert expected <= set(COMPANIES)
    for c in COMPANIES.values():
        assert c.interview_types == [r.interview_type for r in c.rounds] and c.rounds
        assert c.disclaimer.startswith("Modeled on publicly described interview formats. Not affiliated with or endorsed by")
        for r in c.rounds:
            assert r.style and all(q in QUESTIONS for q in r.preferred_question_ids), (c.id, r.preferred_question_ids)
    assert COMPANIES["amazon"].disclaimer.endswith("endorsed by Amazon.")


async def test_list_companies(client):
    r = await client.get("/api/v1/companies")
    assert r.status_code == 200
    companies = r.json()
    assert len(companies) >= 10
    amazon = next(c for c in companies if c["id"] == "amazon")
    assert {"id", "name", "description", "interviewTypes", "level", "values", "rounds", "disclaimer"} <= set(amazon)
    assert {"interviewType", "style", "focus", "numQuestions", "timeLimitMin", "preferredQuestionIds"} <= set(amazon["rounds"][0])
    assert "Not affiliated with or endorsed by Amazon." in amazon["disclaimer"]


async def test_create_session_with_company_applies_defaults(app_client):
    app, client = app_client
    r = await client.post("/api/v1/sessions", json={"interviewType": "resume_jd", "companyId": "amazon", "jdText": "Backend engineer", "timeLimitMin": 30})
    assert r.status_code == 201, r.text
    sid = r.json()["id"]
    s = (await client.get(f"/api/v1/sessions/{sid}")).json()
    assert s["companyId"] == "amazon"
    assert s["timeLimitMin"] == 30  # explicit value wins over the company default
    assert "Leadership Principles" in s["focus"]
    listed = (await client.get("/api/v1/sessions")).json()
    assert listed[0]["companyId"] == "amazon"


async def test_preset_wins_over_company_defaults(client):
    r = await client.post("/api/v1/sessions", json={"interviewType": "system_design", "presetId": "staff-system-design", "companyId": "uber"})
    s = (await client.get(f"/api/v1/sessions/{r.json()['id']}")).json()
    assert s["presetId"] == "staff-system-design" and s["companyId"] == "uber"
    assert s["timeLimitMin"] == 60 and s["focus"] == "large-scale distributed systems, reliability, cost"


async def test_unknown_company_and_unsupported_type(client):
    bad = await client.post("/api/v1/sessions", json={"interviewType": "coding", "companyId": "nope"})
    assert bad.status_code == 400 and bad.json()["error"]["code"] == "unknown_company"

    original = COMPANIES["stripe"]
    COMPANIES["stripe"] = original.model_copy(update={"rounds": [r for r in original.rounds if r.interview_type != "resume_jd"]})
    try:
        mismatch = await client.post("/api/v1/sessions", json={"interviewType": "resume_jd", "companyId": "stripe", "jdText": "x"})
        assert mismatch.status_code == 400 and mismatch.json()["error"]["code"] == "company_mismatch"
    finally:
        COMPANIES["stripe"] = original


async def test_guidance_reaches_interviewer_and_planner_prompts(app_client, monkeypatch):
    app, client = app_client
    seen: list[str] = []
    real = planner.structured

    async def spy(provider, system, prompt, schema, effort):
        seen.append(prompt)
        return await real(provider, system, prompt, schema, effort)

    monkeypatch.setattr(planner, "structured", spy)
    r = await client.post("/api/v1/sessions", json={"interviewType": "resume_jd", "companyId": "amazon", "presetId": "startup-generalist", "jdText": "Backend engineer"})
    sid = r.json()["id"]
    await _start(client, sid)
    async with app.state.db.sessionmaker() as dbs:
        row = await dbs.get(InterviewSession, sid)
        assert "# Company interview format" in row.system_prompt and "bar-raiser" in row.system_prompt
        assert "Customer Obsession" in row.system_prompt and "You do not represent Amazon" in row.system_prompt
        assert "# Interview style" in row.system_prompt  # the preset still applies
    assert any("Company interview format to model: Target company: Amazon." in p for p in seen)


async def test_coding_company_favours_its_bank_questions(app_client):
    app, client = app_client
    r = await client.post("/api/v1/sessions", json={"interviewType": "coding", "companyId": "google", "level": "mid", "language": "python"})
    sid = r.json()["id"]
    await _start(client, sid)
    async with app.state.db.sessionmaker() as dbs:
        row = await dbs.get(InterviewSession, sid)
        bank_ids = [q["bank_id"] for q in row.plan["questions"]]
    assert set(bank_ids) <= set(COMPANIES["google"].rounds[0].preferred_question_ids)


def test_guidance_for_unset_company():
    assert company_guidance(None, "coding") == (None, [])
    text, favoured = company_guidance("startup", "coding")
    assert "Target company: Fast-growing startup." in text and favoured
