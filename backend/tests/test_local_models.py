"""Local models: the Ollama provider and local speech (Whisper + Kokoro) endpoints."""

from __future__ import annotations

import httpx
import pytest
from asgi_lifespan import LifespanManager

from app import speech
from app.api import meta as meta_api
from app.api import speech as speech_api
from app.config import Settings
from app.llm.openai_provider import OllamaProvider
from app.llm.registry import get_provider
from app.main import create_app


def _settings(tmp_path, **kw) -> Settings:
    return Settings(env="test", auth_mode="none", llm_provider="fake", database_url=f"sqlite+aiosqlite:///{tmp_path}/t.db",
                    sandbox_mode="off", rate_limit_per_minute=1000, **kw)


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


# ---- Ollama ----

def test_ollama_provider_uses_openai_compatible_endpoint(tmp_path):
    s = _settings(tmp_path, ollama_base_url="http://127.0.0.1:11434/", ollama_model="qwen3:14b")
    p = get_provider("ollama", s)
    assert isinstance(p, OllamaProvider)
    assert p.model == "qwen3:14b"
    assert str(p.client.base_url).rstrip("/") == "http://127.0.0.1:11434/v1"
    assert p.send_reasoning_effort is False
    assert get_provider("ollama", s, model="llama3.1:8b").model == "llama3.1:8b"


def test_ollama_not_configured_without_url(tmp_path):
    assert not OllamaProvider.configured(_settings(tmp_path))


async def test_providers_lists_installed_ollama_models(tmp_path, make_client, monkeypatch):
    async def fake_models(settings, timeout_s=2.0):
        return ["qwen3:30b", "qwen3:8b"]

    monkeypatch.setattr(meta_api, "ollama_models", fake_models)
    c = await make_client(_settings(tmp_path, ollama_base_url="http://127.0.0.1:11434", ollama_model="qwen3:8b"))
    rows = {p["name"]: p for p in (await c.get("/api/v1/providers")).json()}
    o = rows["ollama"]
    assert o["configured"] is True and o["source"] == "local"
    assert o["models"] == ["qwen3:30b", "qwen3:8b"] and o["defaultModel"] == "qwen3:8b"


async def test_providers_reports_ollama_down(tmp_path, make_client, monkeypatch):
    async def no_models(settings, timeout_s=2.0):
        return []

    monkeypatch.setattr(meta_api, "ollama_models", no_models)
    c = await make_client(_settings(tmp_path, ollama_base_url="http://127.0.0.1:11434"))
    o = {p["name"]: p for p in (await c.get("/api/v1/providers")).json()}["ollama"]
    assert o["configured"] is False and "ollama pull" in o["note"]


async def test_ollama_hidden_when_not_enabled(tmp_path, make_client):
    c = await make_client(_settings(tmp_path))
    assert "ollama" not in {p["name"] for p in (await c.get("/api/v1/providers")).json()}


# ---- speech ----

async def test_speech_off_by_default(tmp_path, make_client):
    c = await make_client(_settings(tmp_path))
    assert (await c.get("/api/v1/config")).json()["speechMode"] == "browser"
    r = await c.post("/api/v1/speech/synthesize", json={"text": "hi"})
    assert r.status_code == 404 and r.json()["error"]["code"] == "speech_disabled"


async def test_local_speech_endpoints(tmp_path, make_client, monkeypatch):
    calls = {}

    async def fake_tts(settings, text, voice=None, speed=1.0):
        calls["tts"] = (text, voice, speed)
        return b"RIFF....WAVE", "audio/wav"

    async def fake_stt(settings, audio, language=None):
        calls["stt"] = audio
        return "I would use a hash map."

    monkeypatch.setattr(speech_api, "synthesize", fake_tts)
    monkeypatch.setattr(speech_api, "transcribe", fake_stt)
    c = await make_client(_settings(tmp_path, speech_mode="local", max_audio_mb=1))
    assert (await c.get("/api/v1/config")).json()["speechMode"] == "local"

    r = await c.post("/api/v1/speech/synthesize", json={"text": "What's the complexity?", "voice": "chip"})
    assert r.status_code == 200 and r.headers["content-type"] == "audio/wav" and r.content.startswith(b"RIFF")
    assert calls["tts"] == ("What's the complexity?", "chip", 1.0)

    r = await c.post("/api/v1/speech/transcribe", files={"audio": ("a.webm", b"\x1aE\xdf\xa3data", "audio/webm")})
    assert r.status_code == 200 and r.json() == {"text": "I would use a hash map."}

    r = await c.post("/api/v1/speech/transcribe", files={"audio": ("a.webm", b"x" * (1024 * 1024 + 10), "audio/webm")})
    assert r.status_code == 413

    assert (await c.post("/api/v1/speech/synthesize", json={"text": ""})).status_code == 422
    assert (await c.post("/api/v1/speech/synthesize", json={"text": "x" * 4001})).status_code == 422


async def test_missing_voice_files_is_a_clear_503(tmp_path, make_client, monkeypatch):
    monkeypatch.setattr(speech, "_kokoro", None)
    c = await make_client(_settings(tmp_path, speech_mode="local", speech_models_dir=str(tmp_path / "none")))
    r = await c.post("/api/v1/speech/synthesize", json={"text": "hello"})
    assert r.status_code == 503 and r.json()["error"]["code"] == "speech_unavailable"


def test_persona_voices():
    assert speech.resolve_voice("Chip") == "am_michael"
    assert speech.resolve_voice("bf_emma") == "bf_emma"
    assert speech.resolve_voice(None) == speech.DEFAULT_VOICE
