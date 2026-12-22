"""Saved résumés: upload, list, reuse, dedupe, limit, rename, delete and per-user isolation."""

from __future__ import annotations

import httpx
import pytest
from asgi_lifespan import LifespanManager

from app.auth import CurrentUser, current_user
from app.main import create_app

CV_A = b"Jane Doe\nPython engineer, 6 years"
CV_B = b"John Roe\nGo engineer, 3 years"


def upload(name: str, data: bytes) -> dict:
    return {"file": (name, data, "text/plain")}


async def test_upload_list_get_and_last_used_order(client):
    r = await client.post("/api/v1/resumes", files=upload("jane-cv.txt", CV_A))
    assert r.status_code == 200, r.text
    a = r.json()
    assert a["name"] == "jane-cv" and a["text"].startswith("Jane Doe") and a["chars"] == len(a["text"])
    assert a["truncated"] is False and a["createdAt"] and a["lastUsedAt"]
    b = (await client.post("/api/v1/resumes", files=upload("john.md", CV_B))).json()

    listed = (await client.get("/api/v1/resumes")).json()
    assert [x["id"] for x in listed] == [b["id"], a["id"]]  # most recently used first
    assert all("text" not in x for x in listed)

    got = await client.get(f"/api/v1/resumes/{a['id']}")
    assert got.status_code == 200 and got.json()["text"] == a["text"]
    listed = (await client.get("/api/v1/resumes")).json()
    assert [x["id"] for x in listed] == [a["id"], b["id"]]  # opening it bumps last_used_at


async def test_same_text_is_not_saved_twice(client):
    a = (await client.post("/api/v1/resumes", files=upload("old.txt", CV_A))).json()
    again = (await client.post("/api/v1/resumes", files=upload("new name.txt", CV_A))).json()
    assert again["id"] == a["id"] and again["name"] == "new name"
    assert len((await client.get("/api/v1/resumes")).json()) == 1


async def test_limit(client, settings):
    for i in range(settings.max_saved_resumes):
        r = await client.post("/api/v1/resumes", files=upload(f"cv{i}.txt", CV_A + str(i).encode()))
        assert r.status_code == 200
    r = await client.post("/api/v1/resumes", files=upload("extra.txt", CV_B))
    assert r.status_code == 409
    assert r.json()["error"]["code"] == "resume_limit" and "Settings" in r.json()["error"]["message"]
    # Re-uploading one already saved still works at the limit.
    assert (await client.post("/api/v1/resumes", files=upload("cv0.txt", CV_A + b"0"))).status_code == 200


async def test_rename(client):
    a = (await client.post("/api/v1/resumes", files=upload("cv.txt", CV_A))).json()
    r = await client.patch(f"/api/v1/resumes/{a['id']}", json={"name": "  Backend roles  "})
    assert r.status_code == 200 and r.json()["name"] == "Backend roles"
    assert (await client.get("/api/v1/resumes")).json()[0]["name"] == "Backend roles"
    assert (await client.patch(f"/api/v1/resumes/{a['id']}", json={"name": "   "})).status_code == 400
    assert (await client.patch(f"/api/v1/resumes/{a['id']}", json={"name": ""})).status_code == 422
    assert (await client.patch("/api/v1/resumes/nope", json={"name": "x"})).status_code == 404


async def test_delete_one_and_all(client):
    a = (await client.post("/api/v1/resumes", files=upload("a.txt", CV_A))).json()
    await client.post("/api/v1/resumes", files=upload("b.txt", CV_B))
    assert (await client.delete(f"/api/v1/resumes/{a['id']}")).status_code == 204
    assert (await client.get(f"/api/v1/resumes/{a['id']}")).status_code == 404
    assert len((await client.get("/api/v1/resumes")).json()) == 1
    assert (await client.delete("/api/v1/resumes")).status_code == 204
    assert (await client.get("/api/v1/resumes")).json() == []


async def test_bad_and_large_files(client, settings):
    r = await client.post("/api/v1/resumes", files={"file": ("cv.exe", b"MZ", "application/octet-stream")})
    assert r.status_code == 400 and r.json()["error"]["code"] == "bad_file"
    big = b"x" * (settings.max_upload_mb * 1024 * 1024 + 1)
    r = await client.post("/api/v1/resumes", files=upload("big.txt", big))
    assert r.status_code == 413 and r.json()["error"]["code"] == "too_large"
    assert (await client.get("/api/v1/resumes")).json() == []
    # The one-off ingest endpoint still works and saves nothing.
    r = await client.post("/api/v1/ingest/resume", files=upload("cv.txt", CV_A))
    assert r.status_code == 200 and (await client.get("/api/v1/resumes")).json() == []


@pytest.fixture
async def two_users(settings):
    """One app, two clients that authenticate as different users."""
    app = create_app(settings)
    who = {"id": "user-a"}
    app.dependency_overrides[current_user] = lambda: CurrentUser(id=who["id"], email=None)
    async with LifespanManager(app):
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as c:
            def as_user(uid: str) -> httpx.AsyncClient:
                who["id"] = uid
                return c

            yield as_user


async def test_other_users_resumes_are_invisible(two_users):
    a = (await two_users("user-a").post("/api/v1/resumes", files=upload("a.txt", CV_A))).json()
    b = two_users("user-b")
    assert (await b.get("/api/v1/resumes")).json() == []
    assert (await b.get(f"/api/v1/resumes/{a['id']}")).status_code == 404
    assert (await b.patch(f"/api/v1/resumes/{a['id']}", json={"name": "mine"})).status_code == 404
    assert (await b.delete(f"/api/v1/resumes/{a['id']}")).status_code == 404
    # The same text is a separate résumé for another user, and deleting all only removes theirs.
    assert (await b.post("/api/v1/resumes", files=upload("b.txt", CV_A))).json()["id"] != a["id"]
    assert (await b.delete("/api/v1/resumes")).status_code == 204
    owner = two_users("user-a")
    assert [x["id"] for x in (await owner.get("/api/v1/resumes")).json()] == [a["id"]]
    assert (await owner.get(f"/api/v1/resumes/{a['id']}")).json()["name"] == "a"
