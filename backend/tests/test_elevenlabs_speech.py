"""ElevenLabs speech (SPEECH_MODE=elevenlabs) behind the /speech endpoints. No real network: every
ElevenLabs call goes to an httpx MockTransport."""

from __future__ import annotations

import json
import logging

import httpx
import pytest
from asgi_lifespan import LifespanManager

from app import speech
from app.config import Settings
from app.main import create_app

KEY = "test-elevenlabs-key-not-real"


def _settings(tmp_path, **kw) -> Settings:
    base = dict(env="test", auth_mode="none", llm_provider="fake", database_url=f"sqlite+aiosqlite:///{tmp_path}/t.db",
                sandbox_mode="off", rate_limit_per_minute=1000, speech_mode="elevenlabs", elevenlabs_api_key=KEY)
    return Settings(**{**base, **kw})


@pytest.fixture
async def make_client():
    opened = []

    async def factory(settings):
        app = create_app(settings)
        m = LifespanManager(app)
        await m.__aenter__()
        c = httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test")
        opened.append((m, c))
        return c

    yield factory
    for m, c in opened:
        await c.aclose()
        await m.__aexit__(None, None, None)


@pytest.fixture(autouse=True)
def fresh_quota(monkeypatch):
    monkeypatch.setattr(speech, "quota", speech.SpeechQuota())
    import app.api.speech as speech_api

    monkeypatch.setattr(speech_api, "quota", speech.quota)


@pytest.fixture
def eleven(monkeypatch):
    """Route ElevenLabs calls to a handler; returns the list of captured requests."""
    state: dict = {"requests": [], "handler": None}
    real_client = speech._client

    def fake_client(settings):
        c = real_client(settings)
        transport = httpx.MockTransport(lambda req: (state["requests"].append(req), state["handler"](req))[1])
        return httpx.AsyncClient(base_url=c.base_url, headers=c.headers, timeout=c.timeout, transport=transport)

    monkeypatch.setattr(speech, "_client", fake_client)
    return state


async def test_falls_back_to_browser_without_key(tmp_path, make_client, caplog):
    with caplog.at_level(logging.WARNING):
        c = await make_client(_settings(tmp_path, elevenlabs_api_key=None))
    assert "ELEVENLABS_API_KEY is not set" in caplog.text
    assert (await c.get("/api/v1/config")).json()["speechMode"] == "browser"
    r = await c.post("/api/v1/speech/synthesize", json={"text": "hi"})
    assert r.status_code == 404 and r.json()["error"]["code"] == "speech_disabled"


async def test_reports_elevenlabs_with_key(tmp_path, make_client):
    c = await make_client(_settings(tmp_path))
    assert (await c.get("/api/v1/config")).json()["speechMode"] == "elevenlabs"


async def test_synthesize_uses_persona_voice_and_returns_mpeg(tmp_path, make_client, eleven):
    eleven["handler"] = lambda req: httpx.Response(200, content=b"ID3mp3data", headers={"Content-Type": "audio/mpeg"})
    c = await make_client(_settings(tmp_path))
    r = await c.post("/api/v1/speech/synthesize", json={"text": "What's the complexity?", "voice": "olive", "speed": 1.1})
    assert r.status_code == 200 and r.headers["content-type"] == "audio/mpeg" and r.content == b"ID3mp3data"

    req = eleven["requests"][0]
    assert req.method == "POST" and req.url.host == "api.elevenlabs.io"
    assert req.url.path == "/v1/text-to-speech/XB0fDUnXU5powFXDhCwa"
    assert req.url.params["output_format"] == "mp3_44100_128"
    assert req.headers["xi-api-key"] == KEY
    body = json.loads(req.content)
    assert body == {"text": "What's the complexity?", "model_id": "eleven_flash_v2_5", "voice_settings": {"speed": 1.1}}


async def test_voice_overrides_and_default(tmp_path, eleven):
    s = _settings(tmp_path, elevenlabs_voices={"Chip": "abcdefghijklmnopqrst"})
    assert speech.resolve_elevenlabs_voice(s, "chip") == "abcdefghijklmnopqrst"
    assert speech.resolve_elevenlabs_voice(s, "cherry") == "21m00Tcm4TlvDq8ikWAM"
    assert speech.resolve_elevenlabs_voice(s, None) == speech.ELEVENLABS_DEFAULT_VOICE
    assert speech.resolve_elevenlabs_voice(s, "af_heart") == speech.ELEVENLABS_DEFAULT_VOICE  # Kokoro id → default
    assert speech.resolve_elevenlabs_voice(s, "ErXwobaYiN019PkySvjV") == "ErXwobaYiN019PkySvjV"  # raw voice id


async def test_transcribe_sends_scribe_request(tmp_path, make_client, eleven):
    eleven["handler"] = lambda req: httpx.Response(200, json={"text": " I would use a hash map. ", "language_code": "en"})
    c = await make_client(_settings(tmp_path))
    r = await c.post("/api/v1/speech/transcribe", files={"audio": ("a.webm", b"\x1aE\xdf\xa3data", "audio/webm")})
    assert r.status_code == 200 and r.json() == {"text": "I would use a hash map."}

    req = eleven["requests"][0]
    assert req.url.path == "/v1/speech-to-text" and req.headers["xi-api-key"] == KEY
    assert req.headers["content-type"].startswith("multipart/form-data")
    raw = req.content
    assert b'name="model_id"' in raw and b"scribe_v1" in raw
    assert b'name="file"' in raw and b"\x1aE\xdf\xa3data" in raw


async def test_bad_key_is_503_and_never_echoed(tmp_path, make_client, eleven, caplog):
    eleven["handler"] = lambda req: httpx.Response(401, json={"detail": {"status": "invalid_api_key"}})
    c = await make_client(_settings(tmp_path))
    with caplog.at_level(logging.INFO):
        r = await c.post("/api/v1/speech/synthesize", json={"text": "hello"})
    assert r.status_code == 503 and r.json()["error"]["code"] == "speech_unavailable"
    assert KEY not in r.text and KEY not in caplog.text
    assert "ELEVENLABS_API_KEY" in caplog.text


async def test_provider_rate_limit_is_429(tmp_path, make_client, eleven):
    eleven["handler"] = lambda req: httpx.Response(429, json={"detail": {"status": "too_many_concurrent_requests"}})
    c = await make_client(_settings(tmp_path))
    r = await c.post("/api/v1/speech/transcribe", files={"audio": ("a.webm", b"data", "audio/webm")})
    assert r.status_code == 429 and r.json()["error"]["code"] == "speech_busy"
    assert "try again" in r.json()["error"]["message"].lower()


async def test_timeout_is_503(tmp_path, make_client, eleven):
    def boom(req):
        raise httpx.ReadTimeout("slow", request=req)

    eleven["handler"] = boom
    c = await make_client(_settings(tmp_path))
    r = await c.post("/api/v1/speech/synthesize", json={"text": "hello"})
    assert r.status_code == 503 and r.json()["error"]["code"] == "speech_unavailable"


async def test_daily_caps(tmp_path, make_client, eleven):
    eleven["handler"] = lambda req: (
        httpx.Response(200, json={"text": "ok"}) if req.url.path.endswith("speech-to-text")
        else httpx.Response(200, content=b"mp3", headers={"Content-Type": "audio/mpeg"})
    )
    c = await make_client(_settings(tmp_path, speech_daily_chars_per_user=10, speech_daily_transcribes_per_user=1))

    assert (await c.post("/api/v1/speech/synthesize", json={"text": "123456"})).status_code == 200
    r = await c.post("/api/v1/speech/synthesize", json={"text": "123456"})  # 12 > 10
    assert r.status_code == 429 and r.json()["error"]["code"] == "speech_quota"
    assert "tomorrow" in r.json()["error"]["message"] and "typing" in r.json()["error"]["message"]
    assert (await c.post("/api/v1/speech/synthesize", json={"text": "1234"})).status_code == 200  # exactly 10
    assert len(eleven["requests"]) == 2  # the refused request never reached ElevenLabs

    audio = {"audio": ("a.webm", b"data", "audio/webm")}
    assert (await c.post("/api/v1/speech/transcribe", files=audio)).status_code == 200
    r = await c.post("/api/v1/speech/transcribe", files=audio)
    assert r.status_code == 429 and r.json()["error"]["code"] == "speech_quota"


async def test_failed_calls_do_not_count(tmp_path, make_client, eleven):
    eleven["handler"] = lambda req: httpx.Response(500)
    c = await make_client(_settings(tmp_path, speech_daily_chars_per_user=10))
    assert (await c.post("/api/v1/speech/synthesize", json={"text": "1234567890"})).status_code == 503
    eleven["handler"] = lambda req: httpx.Response(200, content=b"mp3", headers={"Content-Type": "audio/mpeg"})
    assert (await c.post("/api/v1/speech/synthesize", json={"text": "1234567890"})).status_code == 200


def test_quota_resets_each_utc_day(monkeypatch):
    q = speech.SpeechQuota()
    monkeypatch.setattr(speech.SpeechQuota, "today", staticmethod(lambda: "2026-12-22"))
    q.take("u1", "tts_chars", 10, 10)
    with pytest.raises(speech.SpeechQuotaError):
        q.take("u1", "tts_chars", 1, 10)
    q.take("u2", "tts_chars", 10, 10)  # per user
    monkeypatch.setattr(speech.SpeechQuota, "today", staticmethod(lambda: "2026-12-23"))
    q.take("u1", "tts_chars", 10, 10)
