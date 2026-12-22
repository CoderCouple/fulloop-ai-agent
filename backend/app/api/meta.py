from __future__ import annotations

import time

from fastapi import APIRouter, File, HTTPException, UploadFile
from sqlalchemy import distinct, func, select

from ..auth import User
from ..ingest import IngestError, extract_text
from ..llm.openai_provider import ollama_models
from ..llm.registry import all_providers
from ..provider_keys import KEY_PROVIDERS, provider_status
from ..drills import compute_drills
from ..presets import PRESETS
from ..question_bank import QUESTIONS
from ..speech import server_speech_mode
from ..db import CodeSnapshot, InterviewSession, Message
from ..schemas import AppConfig, Drills, IngestResponse, MeResponse, Preset, ProviderInfo, PublicStats, QuestionSummary
from .deps import DBS, SettingsDep

router = APIRouter()

LANGUAGES = ["python", "javascript", "typescript", "java", "cpp", "go"]


@router.get("/health")
async def health() -> dict:
    return {"status": "ok"}


@router.get("/config", response_model=AppConfig)
async def get_config(settings: SettingsDep) -> AppConfig:
    return AppConfig(
        auth_mode=settings.auth_mode,
        supabase_url=settings.supabase_url if settings.auth_mode == "supabase" else None,
        supabase_anon_key=settings.supabase_anon_key,
        sandbox_enabled=settings.sandbox_mode != "off",
        languages=LANGUAGES,
        default_provider=settings.llm_provider,
        interview_types=["coding", "system_design", "resume_jd"],
        max_upload_mb=settings.max_upload_mb,
        allow_user_keys=settings.allow_user_keys,
        allow_server_keys=settings.allow_server_keys,
        speech_mode=server_speech_mode(settings),
    )


_stats_cache: tuple[float, PublicStats] | None = None


@router.get("/stats", response_model=PublicStats)
async def get_stats(dbs: DBS) -> PublicStats:
    """Public, aggregate-only counts (no per-user data). Cached for 60 seconds."""
    global _stats_cache
    if _stats_cache and time.monotonic() - _stats_cache[0] < 60:
        return _stats_cache[1]
    S = InterviewSession
    started = await dbs.scalar(select(func.count()).select_from(S).where(S.status != "preparing")) or 0
    completed = await dbs.scalar(select(func.count()).select_from(S).where(S.status == "completed")) or 0
    candidates = await dbs.scalar(select(func.count(distinct(S.user_id))).where(S.status != "preparing")) or 0
    answers = await dbs.scalar(select(func.count()).select_from(Message).where(Message.role == "user", Message.visible.is_(True))) or 0
    runs = await dbs.scalar(select(func.count()).select_from(CodeSnapshot)) or 0
    rows = (await dbs.execute(select(S.interview_type, func.count()).where(S.status != "preparing").group_by(S.interview_type))).all()
    result = PublicStats(
        interviews_completed=completed, interviews_started=started, candidates=candidates,
        questions_answered=answers, code_runs=runs, by_type={t: n for t, n in rows},
    )
    _stats_cache = (time.monotonic(), result)
    return result


@router.get("/auth/me", response_model=MeResponse)
async def get_me(user: User, settings: SettingsDep) -> MeResponse:
    return MeResponse(auth_mode=settings.auth_mode, user_id=user.id, email=user.email)


@router.get("/providers", response_model=list[ProviderInfo])
async def list_providers(user: User, settings: SettingsDep, dbs: DBS) -> list[ProviderInfo]:
    """Providers for this user, with whose key sessions will use (their own or the server's)."""
    out = []
    for name, cls in sorted(all_providers().items()):
        if name not in KEY_PROVIDERS:
            if name == "fake" and not cls.configured(settings):
                continue
            configured = cls.configured(settings)
            if name == "ollama":
                if not configured:
                    continue
                models = await ollama_models(settings)
                default = cls.default_model(settings)
                out.append(ProviderInfo(
                    name=name, label=cls.label, configured=bool(models), tool_calling=True, source="local" if models else None,
                    default_model=default if default in models or not models else models[0], models=models,
                    note=None if models else "Ollama isn't running, or has no models. Start it and run `ollama pull qwen3:8b`.",
                ))
                continue
            out.append(ProviderInfo(name=name, label=cls.label, configured=configured, default_model=cls.default_model(settings),
                                    tool_calling=cls.capabilities.tool_calling, source="server" if configured else None))
            continue
        st = await provider_status(dbs, settings, user.id, name)
        note = None
        if st.source is None:
            note = "Add your API key in Settings → AI providers." if settings.allow_user_keys else "Not configured on the server."
        out.append(
            ProviderInfo(
                name=name,
                label=KEY_PROVIDERS[name]["label"],
                configured=st.source is not None,
                default_model=st.model or cls.default_model(settings),
                tool_calling=cls.capabilities.tool_calling,
                note=note,
                source=st.source,
                key_hint=st.key_hint,
                supports_user_keys=settings.allow_user_keys,
            )
        )
    return out


@router.get("/questions", response_model=list[QuestionSummary])
async def list_questions(user: User) -> list[QuestionSummary]:
    return [QuestionSummary(id=q.id, title=q.title, difficulty=q.difficulty, topics=q.topics) for q in QUESTIONS.values()]


@router.get("/presets", response_model=list[Preset])
async def list_presets(user: User) -> list[Preset]:
    return list(PRESETS.values())


@router.get("/drills", response_model=Drills)
async def get_drills(user: User, dbs: DBS) -> Drills:
    """Weak topics from this user's completed scorecards, with short practice sessions to fix them."""
    rows = await dbs.scalars(
        select(InterviewSession)
        .where(InterviewSession.user_id == user.id, InterviewSession.status == "completed", InterviewSession.report.is_not(None))
        .order_by(InterviewSession.created_at.desc())
        .limit(100)
    )
    return compute_drills(list(rows))


@router.post("/ingest/resume", response_model=IngestResponse)
async def ingest_resume(user: User, settings: SettingsDep, file: UploadFile = File(...)) -> IngestResponse:
    limit = settings.max_upload_mb * 1024 * 1024
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(413, detail={"code": "too_large", "message": f"Files must be {settings.max_upload_mb} MB or smaller."})
    try:
        text, truncated = extract_text(file.filename or "", data, settings.max_resume_chars)
    except IngestError as e:
        raise HTTPException(400, detail={"code": "bad_file", "message": str(e)}) from e
    return IngestResponse(text=text, chars=len(text), truncated=truncated)
