from __future__ import annotations

from app.config import Settings
from app.main import check_production

from .conftest import parse_sse


async def create(client, **kw):
    body = {"interviewType": "coding", "mode": "practice", "level": "mid", "language": "python", "numQuestions": 2} | kw
    r = await client.post("/api/v1/sessions", json=body)
    assert r.status_code == 201, r.text
    return r.json()["id"]


async def test_meta(client):
    assert (await client.get("/api/v1/health")).json() == {"status": "ok"}
    cfg = (await client.get("/api/v1/config")).json()
    assert cfg["authMode"] == "none" and "python" in cfg["languages"]
    providers = (await client.get("/api/v1/providers")).json()
    assert any(p["name"] == "fake" and p["configured"] for p in providers)
    st = (await client.get("/api/v1/stats")).json()
    assert {"interviewsCompleted", "candidates", "questionsAnswered", "codeRuns", "byType"} <= set(st)
    qs = (await client.get("/api/v1/questions")).json()
    assert {"id", "title", "difficulty", "topics"} <= set(qs[0])
    assert "expectedApproach" not in qs[0]


async def test_coding_lifecycle(client):
    sid = await create(client)

    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"action": "start"})
    assert r.status_code == 200
    events = parse_sse(r.text)
    names = [e for e, _ in events]
    assert "status" in names and "delta" in names and names[-1] == "done", names
    assert "question" in names and "progress" in names  # interviewer called advance_to_question

    d = (await client.get(f"/api/v1/sessions/{sid}")).json()
    assert d["status"] == "in_progress"
    assert d["progress"]["current"] == 1 and d["progress"]["total"] == 2
    assert d["currentQuestion"]["starterCode"]["python"]
    assert [m["role"] for m in d["messages"]] == ["assistant"]  # opening; hidden start message not shown

    # answer → interviewer loop + evaluator coach note (practice mode)
    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"content": "I'd use a hash map for O(n)."})
    names = [e for e, _ in parse_sse(r.text)]
    assert "coach" in names and names[-1] == "done", names

    # hint chip is visible in the transcript
    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"action": "hint"})
    assert parse_sse(r.text)[-1][0] == "done"

    # code save + run
    code = "print('PASS hello')"
    assert (await client.put(f"/api/v1/sessions/{sid}/code", json={"language": "python", "code": code})).status_code == 204
    run = (await client.post(f"/api/v1/sessions/{sid}/run", json={"language": "python", "code": code, "stdin": ""})).json()
    assert "PASS hello" in run["stdout"] and run["exitCode"] == 0

    # end → report
    r = await client.post(f"/api/v1/sessions/{sid}/end")
    assert parse_sse(r.text)[-1] == ("done", {"messageId": None, "status": "completed"})
    d = (await client.get(f"/api/v1/sessions/{sid}")).json()
    rep = d["report"]
    assert d["status"] == "completed" and rep["verdict"] and 0 <= rep["overallScore"] <= 10
    assert len(rep["questionWiseScores"]) == 2
    assert d["coachNotes"], "practice mode exposes coach notes"
    assert any(m["content"] == "[Candidate requests a hint]" for m in d["messages"])

    md = await client.get(f"/api/v1/sessions/{sid}/export.md")
    assert md.status_code == 200 and "## Transcript" in md.text

    # finished interviews reject further turns
    assert (await client.post(f"/api/v1/sessions/{sid}/turn", json={"content": "hi"})).status_code == 409

    listing = (await client.get("/api/v1/sessions")).json()
    assert listing[0]["id"] == sid and listing[0]["overallScore"] is not None


async def test_resume_jd_requires_context(client):
    r = await client.post("/api/v1/sessions", json={"interviewType": "resume_jd"})
    assert r.status_code == 400 and r.json()["error"]["code"] == "missing_context"


async def test_resume_jd_runs_all_agents(client):
    sid = await create(client, interviewType="resume_jd", mode="mock", resumeText="Built Kafka pipelines at Acme for 4 years.", jdText="Senior data engineer: Kafka, Spark.", numQuestions=3)
    r = await client.post(f"/api/v1/sessions/{sid}/turn", json={"action": "start"})
    phases = [d["phase"] for e, d in parse_sse(r.text) if e == "status"]
    assert {"analyzing_resume", "designing_metrics", "planning"} <= set(phases)
    d = (await client.get(f"/api/v1/sessions/{sid}")).json()
    assert d["resumeAnalysis"]["overall"]["score"] >= 0
    assert d["coachNotes"] == []  # mock mode


async def test_ownership_and_validation(client):
    r = await client.get("/api/v1/sessions/does-not-exist")
    assert r.status_code == 404 and r.json()["error"]["code"] == "not_found"
    r = await client.post("/api/v1/sessions", json={"interviewType": "nope"})
    assert r.status_code == 422 and "error" in r.json()
    sid = await create(client)
    assert (await client.post(f"/api/v1/sessions/{sid}/turn", json={})).status_code == 400
    assert (await client.post(f"/api/v1/sessions/{sid}/end")).status_code == 409  # not started
    assert (await client.delete(f"/api/v1/sessions/{sid}")).status_code == 204
    assert (await client.get(f"/api/v1/sessions/{sid}")).status_code == 404


async def test_ingest(client):
    r = await client.post("/api/v1/ingest/resume", files={"file": ("cv.txt", b"Jane\n\n\n\nPython   engineer", "text/plain")})
    assert r.json() == {"text": "Jane\n\nPython engineer", "chars": 21, "truncated": False}
    r = await client.post("/api/v1/ingest/resume", files={"file": ("cv.exe", b"MZ", "application/octet-stream")})
    assert r.status_code == 400


def test_production_guards():
    import pytest

    with pytest.raises(RuntimeError):
        check_production(Settings(env="production", auth_mode="none", sandbox_mode="local"))
    check_production(Settings(env="production", auth_mode="supabase", sandbox_mode="remote", key_encryption_secret="x" * 40))
    with pytest.raises(RuntimeError):
        check_production(Settings(env="production", auth_mode="supabase", sandbox_mode="remote", allow_user_keys=True, key_encryption_secret=None))
    check_production(Settings(env="production", auth_mode="supabase", sandbox_mode="remote", allow_user_keys=False))
