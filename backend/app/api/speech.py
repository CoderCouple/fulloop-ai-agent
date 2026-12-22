"""Server speech endpoints (SPEECH_MODE=local or elevenlabs): dictation and read-aloud.

"local" keeps audio on this server; "elevenlabs" sends it to ElevenLabs and is capped per user per day.
"""

from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import Response

from ..auth import User
from ..schemas import SynthesizeRequest, TranscribeResponse
from ..speech import SpeechBusyError, SpeechQuotaError, SpeechUnavailableError, quota, server_speech_mode, synthesize, transcribe
from .deps import SettingsDep

router = APIRouter(prefix="/speech", tags=["speech"])


def _require_server_speech(settings) -> None:
    if server_speech_mode(settings) not in ("local", "elevenlabs"):
        raise HTTPException(404, {"code": "speech_disabled", "message": "Server speech is off on this server."})


def _metered(settings) -> bool:
    return settings.speech_mode == "elevenlabs"


def _take(user_id: str, kind: str, amount: int, limit: int) -> None:
    try:
        quota.take(user_id, kind, amount, limit)
    except SpeechQuotaError as e:
        raise HTTPException(429, {"code": "speech_quota", "message": str(e)}) from e


def _provider_error(e: Exception) -> HTTPException:
    if isinstance(e, SpeechBusyError):
        return HTTPException(429, {"code": "speech_busy", "message": str(e)})
    return HTTPException(503, {"code": "speech_unavailable", "message": str(e)})


@router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(user: User, settings: SettingsDep, audio: UploadFile = File(...)) -> TranscribeResponse:
    _require_server_speech(settings)
    data = await audio.read(settings.max_audio_mb * 1024 * 1024 + 1)
    if len(data) > settings.max_audio_mb * 1024 * 1024:
        raise HTTPException(413, {"code": "too_large", "message": f"Recordings are limited to {settings.max_audio_mb} MB."})
    if not data:
        return TranscribeResponse(text="")
    metered = _metered(settings)
    if metered:
        _take(user.id, "transcribe", 1, settings.speech_daily_transcribes_per_user)
    try:
        return TranscribeResponse(text=await transcribe(settings, data))
    except (SpeechUnavailableError, SpeechBusyError) as e:
        if metered:
            quota.give_back(user.id, "transcribe", 1)
        raise _provider_error(e) from e
    except Exception as e:  # undecodable audio etc.
        raise HTTPException(400, {"code": "bad_audio", "message": "Couldn't read that recording."}) from e


@router.post("/synthesize", response_class=Response, responses={200: {"content": {"audio/wav": {}, "audio/mpeg": {}}}})
async def synthesize_speech(body: SynthesizeRequest, user: User, settings: SettingsDep) -> Response:
    _require_server_speech(settings)
    metered = _metered(settings)
    if metered:
        _take(user.id, "tts_chars", len(body.text), settings.speech_daily_chars_per_user)
    try:
        audio, media_type = await synthesize(settings, body.text, body.voice, body.speed)
    except (SpeechUnavailableError, SpeechBusyError) as e:
        if metered:
            quota.give_back(user.id, "tts_chars", len(body.text))
        raise _provider_error(e) from e
    return Response(audio, media_type=media_type, headers={"Cache-Control": "no-store"})
