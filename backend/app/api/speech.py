"""Local speech endpoints (SPEECH_MODE=local): dictation and read-aloud without sending audio anywhere."""

from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import Response

from ..auth import User
from ..schemas import SynthesizeRequest, TranscribeResponse
from ..speech import SpeechUnavailableError, synthesize, transcribe
from .deps import SettingsDep

router = APIRouter(prefix="/speech", tags=["speech"])


def _require_local(settings) -> None:
    if settings.speech_mode != "local":
        raise HTTPException(404, {"code": "speech_disabled", "message": "Local speech is off on this server."})


@router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(user: User, settings: SettingsDep, audio: UploadFile = File(...)) -> TranscribeResponse:
    _require_local(settings)
    data = await audio.read(settings.max_audio_mb * 1024 * 1024 + 1)
    if len(data) > settings.max_audio_mb * 1024 * 1024:
        raise HTTPException(413, {"code": "too_large", "message": f"Recordings are limited to {settings.max_audio_mb} MB."})
    if not data:
        return TranscribeResponse(text="")
    try:
        return TranscribeResponse(text=await transcribe(settings, data))
    except SpeechUnavailableError as e:
        raise HTTPException(503, {"code": "speech_unavailable", "message": str(e)}) from e
    except Exception as e:  # undecodable audio etc.
        raise HTTPException(400, {"code": "bad_audio", "message": "Couldn't read that recording."}) from e


@router.post("/synthesize", response_class=Response, responses={200: {"content": {"audio/wav": {}}}})
async def synthesize_speech(body: SynthesizeRequest, user: User, settings: SettingsDep) -> Response:
    _require_local(settings)
    try:
        wav = await synthesize(settings, body.text, body.voice, body.speed)
    except SpeechUnavailableError as e:
        raise HTTPException(503, {"code": "speech_unavailable", "message": str(e)}) from e
    return Response(wav, media_type="audio/wav", headers={"Cache-Control": "no-store"})
