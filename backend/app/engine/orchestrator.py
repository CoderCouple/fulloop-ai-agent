"""Session lifecycle: prepare → interview turns → grade."""

from __future__ import annotations

import asyncio
import logging
import time
from datetime import UTC, datetime

from sqlalchemy import select

from ..agents import evaluator, grader, interviewer, metrics_designer, planner, resume_analyst
from ..config import Settings
from ..attachments import ATTACHED_SUFFIX
from ..companies import company_guidance
from ..presets import PRESETS
from ..db import AnswerEvaluation, CodeSnapshot, Message, Observation
from ..llm.base import AgentMessage, LLMError, LLMProvider
from ..provider_keys import resolve_provider, server_key_allowed
from .context import TurnContext
from .loop import TurnError, run_interviewer

log = logging.getLogger(__name__)

HINT_TEXT = "[Candidate requests a hint]"
SKIP_TEXT = "[Candidate skips this question]"
START_TEXT = (
    "[Interview starts. Call advance_to_question first, without writing anything before it. Then, in one message, "
    "greet the candidate briefly and present the first question.]"
)


async def agent_provider(ctx: TurnContext, which: str) -> LLMProvider:
    """Provider for a specialist agent, honouring EVALUATOR_/REPORT_ overrides; keys follow the session's owner."""
    settings, session = ctx.settings, ctx.session
    name = getattr(settings, f"{which}_provider", None)
    model = getattr(settings, f"{which}_model", None)
    if name:
        return await resolve_provider(ctx.db, settings, session.user_id, name, model, allow_server=server_key_allowed(settings, session))
    return await resolve_provider(ctx.db, settings, session.user_id, session.provider, model or session.model, allow_server=server_key_allowed(settings, session))


# ---------------- preparation ----------------


async def prepare(ctx: TurnContext) -> None:
    s = ctx.session
    if s.plan and s.system_prompt:
        return
    p = ctx.provider

    async def analysis():
        if s.resume_text and not s.resume_analysis:
            await ctx.emit("status", {"phase": "analyzing_resume", "message": "Reading your resume…"})
            t0 = time.monotonic()
            result, usage = await resume_analyst.analyze(p, s.resume_text, s.jd_text, s.role, s.level)
            await ctx.track("resume_analyst", usage, started=t0)
            return result.model_dump(mode="json")
        return s.resume_analysis

    async def metrics():
        if s.jd_text and s.custom_metrics is None:
            await ctx.emit("status", {"phase": "designing_metrics", "message": "Studying the job description…"})
            t0 = time.monotonic()
            result, usage = await metrics_designer.design(p, s.jd_text)
            await ctx.track("metrics_designer", usage, started=t0)
            return result
        return s.custom_metrics

    s.resume_analysis, s.custom_metrics = await asyncio.gather(analysis(), metrics())
    await ctx.db.commit()

    await ctx.emit("status", {"phase": "planning", "message": "Preparing your interview questions…"})
    summary = interviewer.resume_summary_from(s.resume_analysis)
    preset = PRESETS.get(s.preset_id) if s.preset_id else None
    style = preset.style if preset else None
    company, favoured = company_guidance(s.company_id, s.interview_type)
    t0 = time.monotonic()
    plan, usage = await planner.plan(
        p,
        interview_type=s.interview_type,
        role=s.role,
        level=s.level,
        focus=s.focus,
        num_questions=s.num_questions,
        question_id=s.question_id,
        resume_summary=summary,
        jd_text=s.jd_text,
        style=style,
        company=company,
        preferred_question_ids=favoured,
    )
    await ctx.track("planner", usage, started=t0)
    s.plan = plan
    s.system_prompt = interviewer.build_system_prompt(
        s, plan, s.custom_metrics, summary, style=style, min_follow_ups=ctx.settings.min_follow_ups_resume_jd, company=company
    )
    if s.interview_type == "coding":
        s.code_language = s.code_language or s.language or "python"
    s.status = "in_progress"
    s.started_at = datetime.now(UTC)
    await ctx.db.commit()
    await ctx.emit_progress()


# ---------------- turns ----------------


def _time_note(ctx: TurnContext) -> str:
    s = ctx.session
    remaining = s.time_limit_min * 60 - ctx.elapsed_s()
    flags = dict(s.flags or {})
    note = ""
    if remaining <= 0 and not flags.get("time_up"):
        flags["time_up"] = True
        note = "\n\n[System note: the time limit has been reached. Wrap up now and call end_interview.]"
    elif 0 < remaining <= 300 and not flags.get("five_min"):
        flags["five_min"] = True
        note = "\n\n[System note: about 5 minutes left. Start wrapping up the current question.]"
    if note:
        s.flags = flags
        ctx.touch("flags")
    return note


async def _question_exchange(ctx: TurnContext, qid: str) -> list[tuple[str, str]]:
    start = int((ctx.session.flags or {}).get(f"start_seq_{qid}", 0))
    rows = await ctx.db.scalars(
        select(Message).where(Message.session_id == ctx.session.id, Message.visible.is_(True), Message.seq > start).order_by(Message.seq)
    )
    return [(r.role, r.content) for r in rows]


async def turn(ctx: TurnContext, content: str | None, action: str | None, images: list[dict] | None = None) -> None:
    s = ctx.session
    if action == "start" or s.status == "preparing":
        await prepare(ctx)
    if s.status not in ("in_progress", "wrapping_up"):
        raise TurnError(f"This interview is {s.status.replace('_', ' ')}.")

    if not ctx.history:
        user_text, display, visible = START_TEXT, None, False
    elif action == "hint":
        user_text, display, visible = HINT_TEXT, HINT_TEXT, True
    elif action == "skip":
        user_text, display, visible = SKIP_TEXT, SKIP_TEXT, True
        ctx.pending_skip = True
    elif (content and content.strip()) or images:
        user_text = (content or "").strip() or "(See the attached diagram.)"
        display, visible = (user_text + ATTACHED_SUFFIX) if images else None, True
    else:
        return  # "start" on an interview that already began: nothing to do (client reloads state)

    eval_task: asyncio.Task | None = None
    q = ctx.current_question()
    if q and (content or images) and action is None and s.status == "in_progress":
        answer = (content or "").strip() + (" [The candidate shared a diagram image with this answer.]" if images else "")
        exchange = await _question_exchange(ctx, q["id"]) + [("user", answer.strip())]
        try:
            # Resolved here (not inside the task) so the task never shares the DB session.
            eval_prov = await agent_provider(ctx, "evaluator")
            eval_task = asyncio.create_task(_evaluate(ctx, q, exchange, eval_prov))
        except LLMError as e:
            log.warning("evaluator unavailable for session %s: %s", s.id, e.message)

    await ctx.append(AgentMessage(role="user", content=user_text + _time_note(ctx), images=images or []), visible=visible, display=display or user_text)
    is_answer = q is not None and action is None and bool((content and content.strip()) or images)
    if is_answer:
        # Count candidate answers per question (first = main answer, rest = follow-ups).
        key = f"answers_{q['id']}"
        s.flags = {**(s.flags or {}), key: int((s.flags or {}).get(key, 0)) + 1}
        ctx.touch("flags")
    await ctx.db.commit()
    if is_answer and s.interview_type == "resume_jd":
        await ctx.emit_progress()

    try:
        await run_interviewer(ctx, s.system_prompt or "", interviewer.TOOLS_BY_TYPE[s.interview_type])
    finally:
        if eval_task is not None:
            await _store_evaluation(ctx, eval_task)
        await ctx.db.commit()


async def _evaluate(ctx: TurnContext, q: dict, exchange: list[tuple[str, str]], prov: LLMProvider):
    t0 = time.monotonic()
    result, usage = await evaluator.assess(
        prov, session=ctx.session, question=q, exchange=exchange, custom_metrics=ctx.session.custom_metrics, code=ctx.session.code if ctx.session.interview_type == "coding" else None
    )
    if ctx.session.mode == "practice":
        await ctx.emit("coach", ctx.payload(_coach(result.model_dump())))
    return result, usage, t0, prov.model


def _coach(ev: dict):
    from ..schemas import CoachNote

    return CoachNote(**evaluator.to_coach_note(ev))


async def _store_evaluation(ctx: TurnContext, task: asyncio.Task) -> None:
    try:
        result, usage, t0, model = await task
    except Exception as e:  # the evaluator is best-effort; never fail the turn for it
        log.warning("evaluator failed for session %s: %s", ctx.session.id, e)
        await ctx.track("evaluator", _zero(), error=str(e)[:300])
        return
    ctx.db.add(AnswerEvaluation(session_id=ctx.session.id, question_id=result.question_id, data=result.model_dump()))
    await ctx.track("evaluator", usage, started=t0, model=model)


# ---------------- grading ----------------


async def end(ctx: TurnContext) -> None:
    s = ctx.session
    if s.status == "completed":
        return
    if s.status not in ("in_progress", "wrapping_up", "grading", "failed") or not s.plan:
        raise TurnError("The interview hasn't started yet.")
    s.status = "grading"
    s.ended_at = s.ended_at or datetime.now(UTC)
    cur = ctx.current_question()
    if cur and cur["id"] not in (s.question_status or {}):
        s.question_status = {**(s.question_status or {}), cur["id"]: "done"}
        ctx.touch("question_status")
    await ctx.db.commit()
    await ctx.emit("status", {"phase": "grading", "message": "Scoring your interview…"})

    sid = s.id
    msgs = await ctx.db.scalars(select(Message).where(Message.session_id == sid, Message.visible.is_(True)).order_by(Message.seq))
    transcript = [{"at": m.created_at.strftime("%H:%M:%S"), "who": "Interviewer" if m.role == "assistant" else "Candidate", "text": m.content} for m in msgs]
    evals = [e.data for e in await ctx.db.scalars(select(AnswerEvaluation).where(AnswerEvaluation.session_id == sid).order_by(AnswerEvaluation.id))]
    obs = [
        {"question_id": o.question_id, "dimension": o.dimension, "signal": o.signal, "evidence": o.evidence}
        for o in await ctx.db.scalars(select(Observation).where(Observation.session_id == sid).order_by(Observation.id))
    ]
    snaps = [
        {"created_at": c.created_at, "exit_code": c.exit_code, "stdout": c.stdout[:1500], "stderr": c.stderr[:1500]}
        for c in await ctx.db.scalars(select(CodeSnapshot).where(CodeSnapshot.session_id == sid).order_by(CodeSnapshot.id))
    ]
    # Questions never reached count as skipped (score 0, weight kept).
    status = s.question_status or {}
    skipped = {q["id"] for q in ctx.questions if status.get(q["id"]) in (None, "skipped")}
    if s.phase_times:
        obs.append({"question_id": "timing", "dimension": "timeManagement", "signal": "neutral", "evidence": f"Phase start times: {s.phase_times}"})

    t0 = time.monotonic()
    try:
        prov = await agent_provider(ctx, "report")
        report, usage = await grader.grade(
            prov, session=s, plan=s.plan, transcript=transcript, evaluations=evals, observations=obs,
            custom_metrics=s.custom_metrics, code_snapshots=snaps, skipped=skipped,
        )
    except LLMError as e:
        s.status = "failed"
        s.error = e.message if e.code == "provider_key_required" else "Grading failed. Try “Get feedback” again."
        await ctx.db.commit()
        raise
    await ctx.track("grader", usage, started=t0, model=prov.model)
    s.report = report.model_dump(mode="json")
    s.overall_score = report.overall_score
    s.verdict = report.verdict
    s.status = "completed"
    s.error = None
    await ctx.db.commit()


def _zero():
    from ..llm.base import Usage

    return Usage()
