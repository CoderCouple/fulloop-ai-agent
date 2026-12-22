"""Server speech: speech-to-text and text-to-speech behind the /speech endpoints.

Two backends, picked with SPEECH_MODE:
- "local": Whisper (faster-whisper) and Kokoro (ONNX) on the server's own CPU/GPU; no audio leaves the
  machine. Needs the optional `speech` extra. Models load lazily on first use and are shared.
- "elevenlabs": ElevenLabs Scribe (speech-to-text) and voices (text-to-speech) over HTTPS. Needs
  ELEVENLABS_API_KEY; usage is capped per user per day (see SpeechQuota).
"""

from __future__ import annotations

import asyncio
import io
import logging
import re
import threading
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

import httpx

from .config import Settings

log = logging.getLogger(__name__)

# Each Looper speaks with its own Kokoro voice.
PERSONA_VOICES = {
    "chip": "am_michael",
    "cherry": "af_heart",
    "olive": "bf_emma",
    "berry": "af_bella",
    "poppy": "am_puck",
}
DEFAULT_VOICE = "af_heart"
KOKORO_FILES = ("kokoro-v1.0.onnx", "voices-v1.0.bin")

# The same Loopers on ElevenLabs premade voices. Override any of them with ELEVENLABS_VOICES (JSON).
ELEVENLABS_VOICES = {
    "chip": "pNInz6obpgDQGcFmaJgB",  # Adam: male, US
    "cherry": "21m00Tcm4TlvDq8ikWAM",  # Rachel: female, US
    "olive": "XB0fDUnXU5powFXDhCwa",  # Charlotte: female, British/Swedish
    "berry": "EXAVITQu4vr4xnSDxMaL",  # Sarah: female, US
    "poppy": "ErXwobaYiN019PkySvjV",  # Antoni: male, US
}
ELEVENLABS_DEFAULT_VOICE = "21m00Tcm4TlvDq8ikWAM"  # Rachel
ELEVENLABS_URL = "https://api.elevenlabs.io"
_VOICE_ID_RE = re.compile(r"^[A-Za-z0-9]{20}$")
_TIMEOUT = httpx.Timeout(30.0, connect=5.0)


class SpeechUnavailableError(RuntimeError):
    pass


class SpeechBusyError(RuntimeError):
    """The speech provider is rate limiting us; try again shortly."""


class SpeechQuotaError(RuntimeError):
    """This user has used up today's voice allowance."""


def server_speech_mode(settings: Settings) -> str:
    """The speech mode actually in effect: ElevenLabs without a key falls back to the browser."""
    if settings.speech_mode == "elevenlabs" and not _elevenlabs_key(settings):
        return "browser"
    return settings.speech_mode


def _elevenlabs_key(settings: Settings) -> str:
    return settings.elevenlabs_api_key.get_secret_value().strip() if settings.elevenlabs_api_key else ""


# ---- usage caps ----

class SpeechQuota:
    """Per-user daily usage (TTS characters, transcriptions), keyed by user and UTC date.

    In memory and per process: counts reset on restart and are per instance when scaled out. Good
    enough as a cost guard for a single hosted instance without a database table.
    """

    def __init__(self) -> None:
        self._day = ""
        self._used: dict[tuple[str, str], int] = defaultdict(int)
        self._lock = threading.Lock()

    @staticmethod
    def today() -> str:
        return datetime.now(timezone.utc).date().isoformat()

    def take(self, user_id: str, kind: str, amount: int, limit: int) -> None:
        with self._lock:
            day = self.today()
            if day != self._day:  # new UTC day: drop yesterday's counts
                self._day, self._used = day, defaultdict(int)
            key = (user_id, kind)
            if self._used[key] + amount > limit:
                raise SpeechQuotaError(
                    "You've used today's voice allowance. Voice resets tomorrow (UTC); you can keep typing your answers."
                )
            self._used[key] += amount

    def give_back(self, user_id: str, kind: str, amount: int) -> None:
        with self._lock:
            key = (user_id, kind)
            self._used[key] = max(0, self._used[key] - amount)


quota = SpeechQuota()


# ---- local: Whisper + Kokoro ----

_lock = threading.Lock()
_whisper = None
_kokoro = None


def models_dir(settings: Settings) -> Path:
    return Path(settings.speech_models_dir).expanduser()


def _get_whisper(settings: Settings):
    global _whisper
    with _lock:
        if _whisper is None:
            try:
                from faster_whisper import WhisperModel
            except ImportError as e:
                raise SpeechUnavailableError("Local speech isn't installed. Run `pip install -e \".[speech]\"`.") from e
            _whisper = WhisperModel(
                settings.whisper_model, device="cpu", compute_type="int8", download_root=str(models_dir(settings) / "whisper")
            )
            log.info("loaded whisper model %s", settings.whisper_model)
        return _whisper


def _get_kokoro(settings: Settings):
    global _kokoro
    with _lock:
        if _kokoro is None:
            try:
                from kokoro_onnx import Kokoro
            except ImportError as e:
                raise SpeechUnavailableError("Local speech isn't installed. Run `pip install -e \".[speech]\"`.") from e
            d = models_dir(settings) / "kokoro"
            model, voices = (d / f for f in KOKORO_FILES)
            if not (model.exists() and voices.exists()):
                raise SpeechUnavailableError(f"Kokoro voice files are missing in {d}. Run ./dev.sh to download them.")
            _kokoro = Kokoro(str(model), str(voices))
            log.info("loaded kokoro tts")
        return _kokoro


def _transcribe(settings: Settings, audio: bytes, language: str | None) -> str:
    model = _get_whisper(settings)
    segments, _ = model.transcribe(io.BytesIO(audio), language=language, beam_size=1, vad_filter=True)
    return " ".join(s.text.strip() for s in segments).strip()


def resolve_voice(voice: str | None) -> str:
    v = (voice or "").lower()
    return PERSONA_VOICES.get(v, v or DEFAULT_VOICE)


def _synthesize(settings: Settings, text: str, voice: str | None, speed: float) -> bytes:
    tts = _get_kokoro(settings)  # raises SpeechUnavailableError first if speech isn't set up
    import soundfile as sf

    v = resolve_voice(voice)
    if v not in tts.get_voices():
        v = DEFAULT_VOICE
    samples, rate = tts.create(text, voice=v, speed=speed, lang="en-gb" if v.startswith("b") else "en-us")
    buf = io.BytesIO()
    sf.write(buf, samples, rate, format="WAV", subtype="PCM_16")
    return buf.getvalue()


# ---- ElevenLabs ----

def _client(settings: Settings) -> httpx.AsyncClient:
    """HTTP client for ElevenLabs (tests swap this for one with a mock transport)."""
    return httpx.AsyncClient(base_url=ELEVENLABS_URL, timeout=_TIMEOUT, headers={"xi-api-key": _elevenlabs_key(settings)})


def resolve_elevenlabs_voice(settings: Settings, voice: str | None) -> str:
    v = (voice or "").strip()
    voices = {**ELEVENLABS_VOICES, **{k.lower(): val for k, val in settings.elevenlabs_voices.items()}}
    if v.lower() in voices:
        return voices[v.lower()]
    return v if _VOICE_ID_RE.match(v) else voices.get("default", ELEVENLABS_DEFAULT_VOICE)


def _check(resp: httpx.Response, what: str) -> None:
    if resp.is_success:
        return
    status = resp.status_code
    if status == 429:
        log.warning("elevenlabs %s rate limited", what)
        raise SpeechBusyError("Voice is busy right now. Try again in a moment, or keep typing.")
    if status in (401, 403):
        log.error("elevenlabs %s rejected the API key (HTTP %s); check ELEVENLABS_API_KEY", what, status)
    else:
        log.warning("elevenlabs %s failed with HTTP %s", what, status)
    if what == "transcribe" and status in (400, 422):
        raise ValueError("ElevenLabs couldn't read the recording")
    raise SpeechUnavailableError("Voice isn't available right now. You can keep typing.")


async def _elevenlabs_transcribe(settings: Settings, audio: bytes, language: str | None) -> str:
    data = {"model_id": settings.elevenlabs_stt_model}
    if language:
        data["language_code"] = language
    try:
        async with _client(settings) as c:
            resp = await c.post("/v1/speech-to-text", data=data, files={"file": ("answer.webm", audio, "application/octet-stream")})
    except httpx.HTTPError as e:
        log.warning("elevenlabs transcribe failed: %s", type(e).__name__)
        raise SpeechUnavailableError("Voice isn't available right now. You can keep typing.") from e
    _check(resp, "transcribe")
    return str(resp.json().get("text") or "").strip()


async def _elevenlabs_synthesize(settings: Settings, text: str, voice: str | None, speed: float) -> bytes:
    body: dict = {"text": text, "model_id": settings.elevenlabs_tts_model}
    if speed != 1.0:
        body["voice_settings"] = {"speed": min(1.2, max(0.7, speed))}  # ElevenLabs accepts 0.7–1.2
    path = f"/v1/text-to-speech/{resolve_elevenlabs_voice(settings, voice)}"
    try:
        async with _client(settings) as c:
            resp = await c.post(path, params={"output_format": "mp3_44100_128"}, json=body, headers={"Accept": "audio/mpeg"})
    except httpx.HTTPError as e:
        log.warning("elevenlabs synthesize failed: %s", type(e).__name__)
        raise SpeechUnavailableError("Voice isn't available right now. You can keep typing.") from e
    _check(resp, "synthesize")
    return resp.content


# ---- dispatch ----

async def transcribe(settings: Settings, audio: bytes, language: str | None = None) -> str:
    if settings.speech_mode == "elevenlabs":
        return await _elevenlabs_transcribe(settings, audio, language)
    return await asyncio.to_thread(_transcribe, settings, audio, language)


async def synthesize(settings: Settings, text: str, voice: str | None = None, speed: float = 1.0) -> tuple[bytes, str]:
    """Speech audio for `text` and its media type (WAV from Kokoro, MP3 from ElevenLabs)."""
    if settings.speech_mode == "elevenlabs":
        return await _elevenlabs_synthesize(settings, text, voice, speed), "audio/mpeg"
    return await asyncio.to_thread(_synthesize, settings, text, voice, speed), "audio/wav"
