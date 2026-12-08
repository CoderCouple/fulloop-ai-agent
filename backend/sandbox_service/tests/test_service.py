from fastapi.testclient import TestClient

from sandbox_service.service import app

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert "python" in r.json()["languages"]


def test_run_camel_case():
    r = client.post("/run", json={"language": "python", "code": "print(2+2)", "stdin": ""})
    assert r.status_code == 200
    body = r.json()
    assert body["stdout"].strip() == "4"
    assert set(body) == {"stdout", "stderr", "exitCode", "timeMs", "timedOut", "compileError"}


def test_token_required(monkeypatch):
    monkeypatch.setenv("SANDBOX_TOKEN", "s3cret")
    assert client.post("/run", json={"language": "python", "code": "print(1)"}).status_code == 401
    r = client.post("/run", json={"language": "python", "code": "print(1)"}, headers={"X-Sandbox-Token": "s3cret"})
    assert r.status_code == 200


def test_bad_language_rejected():
    assert client.post("/run", json={"language": "cobol", "code": ""}).status_code == 422
