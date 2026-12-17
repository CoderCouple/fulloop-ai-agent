"""Local speech: speech-to-text with Whisper (faster-whisper) and text-to-speech with Kokoro (ONNX).

Both run on the server's own CPU/GPU; no audio leaves the machine. Enabled with SPEECH_MODE=local
and the optional `speech` extra. Models load lazily on first use and are shared across requests.
"""

from __future__ import annotations

import asyncio
import io
import logging
import threading
from pathlib import Path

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


class SpeechUnavailableError(RuntimeError):
    pass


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
    import soundfile as sf

    tts = _get_kokoro(settings)
    v = resolve_voice(voice)
    if v not in tts.get_voices():
        v = DEFAULT_VOICE
    samples, rate = tts.create(text, voice=v, speed=speed, lang="en-gb" if v.startswith("b") else "en-us")
    buf = io.BytesIO()
    sf.write(buf, samples, rate, format="WAV", subtype="PCM_16")
    return buf.getvalue()


async def transcribe(settings: Settings, audio: bytes, language: str | None = None) -> str:
    return await asyncio.to_thread(_transcribe, settings, audio, language)


async def synthesize(settings: Settings, text: str, voice: str | None = None, speed: float = 1.0) -> bytes:
    return await asyncio.to_thread(_synthesize, settings, text, voice, speed)
