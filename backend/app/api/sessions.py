from __future__ import annotations

from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse
from sqlalchemy import delete, select

from ..auth import User
from ..db import AgentStep, AnswerEvaluation, CodeSnapshot, InterviewSession, Message, Observation, visible_messages
from ..engine import orchestrator
from ..engine.context import TurnContext, follow_up_counts
from ..llm.base import AgentMessage, LLMError
from ..auth import is_admin
from ..provider_keys import ProviderKeyRequired, count_server_session, free_sessions_left, free_sessions_used_message, provider_status, resolve_provider
from ..attachments import AttachmentError, decode, to_images
from ..companies import COMPANIES, company_round
from ..presets import PRESETS
from ..rubrics import DEFAULT_QUESTION_COUNT
from ..sandbox.client import SandboxError, run_code
from ..schemas import (
    Attachment,
    ChatMessage,
    CoachNote,
    CodeState,
    Progress,
    PublicQuestion,
    Report,
    ResumeAnalysis,
    RunRequest,
    RunResult,
    SessionCreate,
    SessionCreated,
    SessionDetail,
    SessionSummary,
    TurnRequest,
)
from ..agents.evaluator import to_coach_note
from .deps import DB, DBS, Owned, RateLimited, SettingsDep
from .sse import stream_operation

router = APIRouter(prefix="/sessions")


def _aware(dt: datetime | None) -> datetime | None:
    return dt.replace(tzinfo=UTC) if dt is not None and dt.tzinfo is None else dt


def summary(s: InterviewSession) -> SessionSummary:
    return SessionSummary(
        id=s.id, created_at=_aware(s.created_at), interview_type=s.interview_type, mode=s.mode, role=s.role, level=s.level,
        status=s.status, provider=s.provider, model=s.model, overall_score=s.overall_score, verdict=s.verdict,
        cost_usd=round(s.cost_usd or 0, 4), preset_id=s.preset_id,
        company_id=s.company_id,
    )


@router.post("", response_model=SessionCreated, status_code=201)
async def create_session(body: SessionCreate, user: User, dbs: DBS, settings: SettingsDep) -> SessionCreated:
    provider_name = body.provider or settings.llm_provider
    try:
        provider = await resolve_provider(dbs, settings, user.id, provider_name, body.model)
    except ProviderKeyRequired as e:
        raise HTTPException(400, detail={"code": e.code, "message": e.message, "provider": provider_name}) from e
    except LLMError as e:
        raise HTTPException(400, detail={"code": "provider_unavailable", "message": e.message}) from e
    # Whose key the interview runs on. Server-key interviews count against the free allowance.
    key_source = (await provider_status(dbs, settings, user.id, provider_name)).source
    on_server_key = key_source == "server" and settings.server_key_free_sessions is not None and not is_admin(user, settings)
    if on_server_key and not await free_sessions_left(dbs, settings, user.id):
        raise HTTPException(400, detail={"code": "provider_key_required", "message": free_sessions_used_message(), "provider": provider_name})
    preset = None
    given = set(body.model_fields_set)  # fields the caller set; defaults never override them
    if body.preset_id:
        preset = PRESETS.get(body.preset_id)
        if preset is None:
            raise HTTPException(400, detail={"code": "unknown_preset", "message": f"Unknown preset '{body.preset_id}'."})
        if body.interview_type not in preset.interview_types:
            raise HTTPException(400, detail={"code": "preset_mismatch", "message": f"The '{preset.label}' preset doesn't cover this interview type."})
        if "level" not in given and preset.level:
            body.level = preset.level
            given.add("level")
        if "focus" not in given and preset.focus:
            body.focus = preset.focus
            given.add("focus")
        if "num_questions" not in given and preset.num_questions:
            body.num_questions = preset.num_questions
            given.add("num_questions")
        if "time_limit_min" not in given and preset.time_limit_min:
            body.time_limit_min = preset.time_limit_min
            given.add("time_limit_min")
    company = None
    if body.company_id:
        company = COMPANIES.get(body.company_id)
        if company is None:
            raise HTTPException(400, detail={"code": "unknown_company", "message": f"Unknown company set '{body.company_id}'."})
        rnd = company_round(company, body.interview_type)
        if rnd is None:
            raise HTTPException(400, detail={"code": "company_mismatch", "message": f"The {company.name} set doesn't cover this interview type."})
        # The preset (style) takes precedence; the company set fills what's still unset.
        if "level" not in given and company.level:
            body.level = company.level
        if "focus" not in given and rnd.focus:
            body.focus = rnd.focus
        if "num_questions" not in given and rnd.num_questions:
            body.num_questions = rnd.num_questions
        if "time_limit_min" not in given and rnd.time_limit_min:
            body.time_limit_min = rnd.time_limit_min
    if body.interview_type == "resume_jd" and not (body.resume_text or body.jd_text):
        raise HTTPException(400, detail={"code": "missing_context", "message": "Add a resume or a job description for this interview type."})
    s = InterviewSession(
        user_id=user.id,
        interview_type=body.interview_type,
        mode=body.mode,
        role=body.role.strip() or "Software Engineer",
        level=body.level,
        focus=(body.focus or "").strip() or None,
        num_questions=body.num_questions or DEFAULT_QUESTION_COUNT[body.interview_type],
        time_limit_min=body.time_limit_min,
        language=body.language or ("python" if body.interview_type == "coding" else None),
        question_id=body.question_id,
        resume_text=(body.resume_text or "")[: settings.max_resume_chars] or None,
        jd_text=(body.jd_text or "")[: settings.max_jd_chars] or None,
        provider=provider_name,
        model=provider.model,
        preset_id=preset.id if preset else None,
        company_id=company.id if company else None,
        status="preparing",
        hints={},
        question_status={},
        phase_times={},
        flags={"key_source": key_source} if key_source else {},
    )
    dbs.add(s)
    if on_server_key:
        await count_server_session(dbs, settings, user.id)
    await dbs.commit()
    return SessionCreated(id=s.id, status=s.status)


@router.get("", response_model=list[SessionSummary])
async def list_sessions(user: User, dbs: DBS, limit: int = Query(50, ge=1, le=200), before: datetime | None = None) -> list[SessionSummary]:
    q = select(InterviewSession).where(InterviewSession.user_id == user.id)
    if before:
        q = q.where(InterviewSession.created_at < before)
    rows = await dbs.scalars(q.order_by(InterviewSession.created_at.desc()).limit(limit))
    return [summary(r) for r in rows]


@router.get("/{session_id}", response_model=SessionDetail)
async def get_session(s: Owned, dbs: DBS, settings: SettingsDep) -> SessionDetail:
    msgs = await visible_messages(dbs, s.id)
    evals = await dbs.scalars(select(AnswerEvaluation).where(AnswerEvaluation.session_id == s.id).order_by(AnswerEvaluation.id))
    started = _aware(s.started_at)
    elapsed = int(((_aware(s.ended_at) or datetime.now(UTC)) - started).total_seconds()) if started else 0
    questions = (s.plan or {}).get("questions", [])
    q = questions[s.current_question - 1] if 1 <= s.current_question <= len(questions) else None
    return SessionDetail(
        **summary(s).model_dump(),
        focus=s.focus,
        language=s.language,
        time_limit_min=s.time_limit_min,
        started_at=started,
        ended_at=_aware(s.ended_at),
        error=s.error,
        progress=Progress(
            follow_ups=follow_up_counts(s, settings.min_follow_ups_resume_jd)[0],
            follow_ups_required=follow_up_counts(s, settings.min_follow_ups_resume_jd)[1],
            current=s.current_question, total=len(questions), phase=s.phase,
            hints_used=int((s.hints or {}).get(q["id"], 0)) if q else 0, elapsed_s=elapsed, time_limit_s=s.time_limit_min * 60,
        ),
        messages=[
            ChatMessage(
                id=m.id, role="user" if m.role == "user" else "assistant", content=m.content, created_at=_aware(m.created_at),
                has_attachment=m.role == "user" and '"images": [{' in m.payload,
            )
            for m in msgs
        ],
        current_question=PublicQuestion(
            id=q["id"], index=s.current_question, total=len(questions), title=q.get("title", ""), prompt_markdown=q.get("prompt", ""),
            difficulty=q.get("difficulty"), starter_code=q.get("starter_code") or {},
        ) if q else None,
        code=CodeState(language=s.code_language, code=s.code) if s.code and s.code_language else None,
        last_run=RunResult(**s.last_run) if s.last_run else None,
        coach_notes=[CoachNote(**to_coach_note(e.data)) for e in evals] if s.mode == "practice" else [],
        resume_analysis=ResumeAnalysis(**s.resume_analysis) if s.resume_analysis else None,
        report=Report(**s.report) if s.report else None,
    )


CHILD_TABLES = (Message, Observation, AnswerEvaluation, CodeSnapshot, AgentStep)


async def _delete_sessions(dbs, session_ids: list[str]) -> None:
    """Delete sessions and their rows. Children are deleted explicitly so SQLite (no FK cascade) matches Postgres."""
    if not session_ids:
        return
    for model in CHILD_TABLES:
        await dbs.execute(delete(model).where(model.session_id.in_(session_ids)))
    await dbs.execute(delete(InterviewSession).where(InterviewSession.id.in_(session_ids)))
    await dbs.commit()


@router.delete("", status_code=204)
async def delete_all_sessions(user: User, dbs: DBS) -> Response:
    """Delete every interview (and its data) for the signed-in user."""
    ids = list(await dbs.scalars(select(InterviewSession.id).where(InterviewSession.user_id == user.id)))
    await _delete_sessions(dbs, ids)
    return Response(status_code=204)


@router.delete("/{session_id}", status_code=204)
async def delete_session(s: Owned, dbs: DBS) -> Response:
    await _delete_sessions(dbs, [s.id])
    return Response(status_code=204)


@router.post("/{session_id}/turn", dependencies=[RateLimited])
async def session_turn(body: TurnRequest, s: Owned, db: DB, settings: SettingsDep):
    if s.status in ("completed", "grading"):
        raise HTTPException(409, detail={"code": "finished", "message": "This interview has ended."})
    try:
        images = to_images(body.attachments)
    except AttachmentError as e:
        raise HTTPException(400, detail={"code": "bad_attachment", "message": str(e)}) from e
    if images and body.action:
        raise HTTPException(400, detail={"code": "bad_attachment", "message": "Attach images to an answer, not to a hint or skip."})
    if not body.action and not (body.content and body.content.strip()) and not images:
        raise HTTPException(400, detail={"code": "empty", "message": "Type an answer first."})

    async def op(ctx: TurnContext) -> None:
        await orchestrator.turn(ctx, body.content, body.action, images=images)

    return await stream_operation(db, settings, s.id, op)


@router.get("/{session_id}/attachments/{message_id}/{index}", response_class=Response)
async def get_attachment(message_id: int, index: int, s: Owned, dbs: DBS) -> Response:
    """Image attached to one of this interview's messages (owner only)."""
    row = await dbs.get(Message, message_id)
    if row is None or row.session_id != s.id:
        raise HTTPException(404, detail={"code": "not_found", "message": "Attachment not found."})
    images = AgentMessage.from_json(row.payload).images
    if not 0 <= index < len(images):
        raise HTTPException(404, detail={"code": "not_found", "message": "Attachment not found."})
    img = images[index]
    data = decode(Attachment(media_type=img["media_type"], data_base64=img["data"]))
    return Response(content=data, media_type=img["media_type"], headers={"Cache-Control": "private, max-age=3600"})


@router.put("/{session_id}/code", status_code=204)
async def save_session_code(body: CodeState, s: Owned, dbs: DBS) -> Response:
    if s.interview_type != "coding":
        raise HTTPException(400, detail={"code": "not_coding", "message": "Only coding interviews have an editor."})
    s.code, s.code_language = body.code, body.language
    await dbs.commit()
    return Response(status_code=204)


@router.post("/{session_id}/run", response_model=RunResult, dependencies=[RateLimited])
async def run_session_code(body: RunRequest, s: Owned, dbs: DBS, settings: SettingsDep) -> RunResult:
    if s.interview_type != "coding":
        raise HTTPException(400, detail={"code": "not_coding", "message": "Only coding interviews can run code."})
    try:
        result = await run_code(settings, body.language, body.code, body.stdin)
    except SandboxError as e:
        raise HTTPException(e.status, detail={"code": "sandbox", "message": e.message}) from e
    s.code, s.code_language, s.last_run = body.code, body.language, result.model_dump(mode="json")
    dbs.add(CodeSnapshot(session_id=s.id, language=body.language, code=body.code, stdout=result.stdout, stderr=result.stderr, exit_code=result.exit_code))
    await dbs.commit()
    return result


@router.post("/{session_id}/end", dependencies=[RateLimited])
async def end_session(s: Owned, db: DB, settings: SettingsDep):
    if s.status == "preparing":
        raise HTTPException(409, detail={"code": "not_started", "message": "The interview hasn't started yet."})

    async def op(ctx: TurnContext) -> None:
        await orchestrator.end(ctx)

    return await stream_operation(db, settings, s.id, op)


@router.get("/{session_id}/export.md", response_class=PlainTextResponse)
async def export_session(s: Owned, dbs: DBS) -> PlainTextResponse:
    msgs = await visible_messages(dbs, s.id)
    lines = [f"# {s.interview_type.replace('_', ' ').title()} interview — {s.role} ({s.level})", "", f"Date: {_aware(s.created_at):%Y-%m-%d} · Mode: {s.mode} · Model: {s.model}", ""]
    if s.report:
        r = Report(**s.report)
        lines += [f"## Score: {r.overall_score}/10 · {r.verdict.replace('_', ' ')}", "", r.summary, "", "### Dimensions"]
        lines += [f"- **{d.name}**: {d.score}/10 — {d.feedback}" for d in r.dimensions + r.custom_metrics]
        lines += ["", "### Questions"]
        for q in r.question_wise_scores:
            lines += [f"#### {q.title} — {q.score}/10 (weight {q.significance_factor}, hints {q.hints_used})", f"- Went well: {q.what_went_well}", f"- To improve: {q.what_to_improve}", f"- Model answer: {q.model_answer_outline}", ""]
        lines += ["### Strengths", *[f"- {p}" for p in r.positives], "", "### To work on", *[f"- {n}" for n in r.negatives], "", "### Study plan", *[f"- **{i.topic}**: {i.why}" for i in r.study_plan], ""]
    lines += ["## Transcript", ""]
    lines += [f"**{'Interviewer' if m.role == 'assistant' else 'You'}** ({_aware(m.created_at):%H:%M}): {m.content}\n" for m in msgs]
    return PlainTextResponse(
        "\n".join(lines), media_type="text/markdown", headers={"Content-Disposition": f'attachment; filename="interview-{s.id[:8]}.md"'}
    )
