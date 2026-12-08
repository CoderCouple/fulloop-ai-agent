"""Interviewer tools: input schemas (validated before running), implementations, public summaries."""

from __future__ import annotations

import json
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import select

from ..agents.evaluator import notes_for_interviewer
from ..db import AnswerEvaluation, CodeSnapshot, Observation
from ..llm.base import ToolCall, ToolResult, ToolSpec
from ..rubrics import CODING_PHASES, MAX_HINTS, dimension_names
from ..sandbox.client import SandboxError, run_code
from .context import TurnContext, follow_up_counts


class NoArgs(BaseModel):
    pass


class AdvanceArgs(BaseModel):
    reason: str = Field(description="Why you're moving on (answered, time, candidate request)")
    skipped: bool = Field(False, description="True if the candidate skipped or didn't really answer")


class ObservationArgs(BaseModel):
    dimension: str = Field(description="One of the rubric dimension names (or a custom metric name)")
    signal: Literal["positive", "negative", "neutral"]
    evidence: str = Field(description="Short, specific note of what the candidate said or did", max_length=600)


class PhaseArgs(BaseModel):
    phase: Literal["questioning", "solving", "coding", "debugging", "evaluating"]


class RunArgs(BaseModel):
    stdin: str = Field("", description="Optional standard input", max_length=5000)


class EndArgs(BaseModel):
    reason: str


@dataclass
class ToolOutcome:
    output: dict | str
    summary: str | None = None  # shown to the candidate as a small activity line
    is_error: bool = False


Impl = Callable[[TurnContext, BaseModel], Awaitable[ToolOutcome]]


async def get_interview_state(ctx: TurnContext, _: NoArgs) -> ToolOutcome:
    s = ctx.session
    q = ctx.current_question()
    remaining = max(0, s.time_limit_min * 60 - ctx.elapsed_s())
    return ToolOutcome(
        {
            "current_question": {k: q.get(k) for k in ("id", "title", "prompt")} if q else None,
            "position": f"{s.current_question} of {len(ctx.questions)}",
            "questions": [
                {"id": x["id"], "title": x.get("title"), "status": (s.question_status or {}).get(x["id"], "current" if q and x["id"] == q["id"] else "pending")}
                for x in ctx.questions
            ],
            "elapsed_minutes": round(ctx.elapsed_s() / 60, 1),
            "remaining_minutes": round(remaining / 60, 1),
            "hints_used_on_current": int((s.hints or {}).get(q["id"], 0)) if q else 0,
            "phase": s.phase,
            "status": s.status,
        }
    )


async def advance_to_question(ctx: TurnContext, args: AdvanceArgs) -> ToolOutcome:
    s = ctx.session
    cur = ctx.current_question()
    if s.interview_type == "resume_jd" and cur and not (args.skipped or ctx.pending_skip):
        done, required = follow_up_counts(s, ctx.settings.min_follow_ups_resume_jd)
        remaining = s.time_limit_min * 60 - ctx.elapsed_s()
        if required is not None and done < required and remaining > 300:
            row = await ctx.db.scalar(
                select(AnswerEvaluation)
                .where(AnswerEvaluation.session_id == s.id, AnswerEvaluation.question_id == cur["id"])
                .order_by(AnswerEvaluation.id.desc())
                .limit(1)
            )
            suggestions = [row.data["suggested_follow_up"]] if row and row.data.get("suggested_follow_up") else []
            suggestions += [f for f in cur.get("follow_ups") or [] if f not in suggestions]
            return ToolOutcome(
                {
                    "advanced": False,
                    "reason": "ask more follow-ups first",
                    "follow_ups_done": done,
                    "required": required,
                    "suggestions": suggestions[:5],
                    "instruction": "Ask one short follow-up about what the candidate just said before moving on.",
                }
            )
    if cur:
        s.question_status = {**(s.question_status or {}), cur["id"]: "skipped" if (args.skipped or ctx.pending_skip) else "done"}
        ctx.touch("question_status")
    ctx.pending_skip = False
    if s.current_question >= len(ctx.questions):
        return ToolOutcome({"no_more_questions": True, "instruction": "Wrap up the interview and call end_interview."}, "All questions covered")
    s.current_question += 1
    q = ctx.current_question()
    assert q is not None
    s.flags = {**(s.flags or {}), f"start_seq_{q['id']}": len(ctx.history)}
    ctx.touch("flags")
    if s.interview_type == "coding":
        s.phase = "questioning"
        s.phase_times = {**(s.phase_times or {}), f"{q['id']}:questioning": datetime.now(UTC).isoformat()}
        ctx.touch("phase_times")
        starter = (q.get("starter_code") or {}).get(s.code_language or s.language or "python")
        if starter:
            s.code = starter
            s.code_language = s.code_language or s.language or "python"
    await ctx.emit_question()
    await ctx.emit_progress()
    return ToolOutcome(
        {
            "advanced": True,
            "now_on": {k: q.get(k) for k in ("id", "title", "prompt", "difficulty")},
            "private_notes": {k: q.get(k) for k in ("expected_answer", "follow_ups", "warmups")},
            "hints_available": len(q.get("hint_ladder") or []),
            "instruction": "Present this question to the candidate in your own words now.",
        },
        f"Question {s.current_question} of {len(ctx.questions)}",
    )


async def give_hint(ctx: TurnContext, _: NoArgs) -> ToolOutcome:
    q = ctx.current_question()
    if not q:
        return ToolOutcome("No active question. Call advance_to_question first.", is_error=True)
    used = int((ctx.session.hints or {}).get(q["id"], 0))
    ladder = q.get("hint_ladder") or []
    if used >= min(MAX_HINTS[ctx.session.mode], len(ladder)):
        return ToolOutcome({"hint": None, "note": "Hint limit reached for this question. Encourage the candidate or offer to move on."})
    ctx.session.hints = {**(ctx.session.hints or {}), q["id"]: used + 1}
    ctx.touch("hints")
    await ctx.emit_progress()
    return ToolOutcome({"hint_number": used + 1, "hint": ladder[used], "instruction": "Phrase this hint naturally; don't reveal more than it says."}, f"Hint {used + 1} given")


async def record_observation(ctx: TurnContext, args: ObservationArgs) -> ToolOutcome:
    allowed = set(dimension_names(ctx.session.interview_type)) | {m["name"] for m in ctx.session.custom_metrics or []}
    if args.dimension not in allowed:
        return ToolOutcome(f"Unknown dimension '{args.dimension}'. Use one of: {', '.join(sorted(allowed))}", is_error=True)
    q = ctx.current_question()
    ctx.db.add(Observation(session_id=ctx.session.id, question_id=q["id"] if q else "general", dimension=args.dimension, signal=args.signal, evidence=args.evidence))
    return ToolOutcome({"recorded": True})


async def get_evaluator_notes(ctx: TurnContext, _: NoArgs) -> ToolOutcome:
    q = ctx.current_question()
    if not q:
        return ToolOutcome({"note": "No active question."})
    row = await ctx.db.scalar(
        select(AnswerEvaluation).where(AnswerEvaluation.session_id == ctx.session.id, AnswerEvaluation.question_id == q["id"]).order_by(AnswerEvaluation.id.desc()).limit(1)
    )
    return ToolOutcome(notes_for_interviewer(row.data if row else None))


async def set_phase(ctx: TurnContext, args: PhaseArgs) -> ToolOutcome:
    s = ctx.session
    cur = CODING_PHASES.index(s.phase) if s.phase in CODING_PHASES else 0
    new = CODING_PHASES.index(args.phase)
    if new < cur:
        return ToolOutcome(f"Phases only move forward (currently '{s.phase}').", is_error=True)
    q = ctx.current_question()
    s.phase = args.phase
    s.phase_times = {**(s.phase_times or {}), f"{q['id'] if q else 'q'}:{args.phase}": datetime.now(UTC).isoformat()}
    ctx.touch("phase_times")
    await ctx.emit_progress()
    return ToolOutcome({"phase": args.phase}, f"Phase: {args.phase}")


async def get_code_snapshot(ctx: TurnContext, _: NoArgs) -> ToolOutcome:
    s = ctx.session
    return ToolOutcome({"language": s.code_language, "code": (s.code or "")[:8000], "last_run": s.last_run})


async def run_candidate_code(ctx: TurnContext, args: RunArgs) -> ToolOutcome:
    s = ctx.session
    if not s.code:
        return ToolOutcome("The editor is empty.", is_error=True)
    try:
        result = await run_code(ctx.settings, s.code_language or "python", s.code, args.stdin)
    except SandboxError as e:
        return ToolOutcome(f"Code runner unavailable: {e.message}", is_error=True)
    data = result.model_dump(mode="json")
    s.last_run = data
    ctx.db.add(CodeSnapshot(session_id=s.id, language=s.code_language or "python", code=s.code, stdout=result.stdout, stderr=result.stderr, exit_code=result.exit_code))
    return ToolOutcome({**data, "stdout": result.stdout[:4000], "stderr": result.stderr[:4000]}, "Interviewer ran your code")


async def end_interview(ctx: TurnContext, args: EndArgs) -> ToolOutcome:
    s = ctx.session
    cur = ctx.current_question()
    if cur and cur["id"] not in (s.question_status or {}):
        s.question_status = {**(s.question_status or {}), cur["id"]: "done"}
        ctx.touch("question_status")
    s.status = "wrapping_up"
    await ctx.emit_progress()
    return ToolOutcome({"ended": True, "instruction": "Give a brief, friendly closing line. Do not give scores."}, "Interview complete")


@dataclass
class Tool:
    spec: ToolSpec
    impl: Impl


def _tool(name: str, desc: str, model: type[BaseModel], impl: Impl) -> Tool:
    return Tool(ToolSpec(name=name, description=desc, input_model=model), impl)


ALL_TOOLS: dict[str, Tool] = {
    t.spec.name: t
    for t in [
        _tool("get_interview_state", "Get the current question, question list with status, elapsed and remaining time, hints used and coding phase.", NoArgs, get_interview_state),
        _tool("advance_to_question", "Finish the current question (or start the first one) and move to the next planned question. Returns the next question and private notes. Call before presenting any new question.", AdvanceArgs, advance_to_question),
        _tool("give_hint", "Get the next planned hint for the current question. Use only when the candidate asks for help or is clearly stuck after a guiding question.", NoArgs, give_hint),
        _tool("record_observation", "Record specific evidence about the candidate for a rubric dimension. Call whenever you see clear evidence, positive or negative.", ObservationArgs, record_observation),
        _tool("get_evaluator_notes", "Get the evaluator's latest assessment of the current question: score so far, gaps, suggested follow-up.", NoArgs, get_evaluator_notes),
        _tool("set_phase", "Coding rounds only: move the interview to the next phase (forward only).", PhaseArgs, set_phase),
        _tool("get_code_snapshot", "Coding rounds only: read the candidate's current code, language and last run output.", NoArgs, get_code_snapshot),
        _tool("run_code", "Coding rounds only: run the candidate's current code (its main contains tests) and get stdout, stderr and exit code.", RunArgs, run_candidate_code),
        _tool("end_interview", "End the interview when the plan is finished, time is up, or the candidate wants to stop.", EndArgs, end_interview),
    ]
}


def tools_for(names: list[str]) -> list[Tool]:
    return [ALL_TOOLS[n] for n in names]


async def execute(call: ToolCall, ctx: TurnContext, allowed: dict[str, Tool]) -> tuple[ToolResult, str | None]:
    tool = allowed.get(call.name)
    if tool is None:
        return ToolResult(call.id, call.name, f"Unknown tool '{call.name}'.", is_error=True), None
    if call.parse_error:
        return ToolResult(call.id, call.name, "Arguments were not valid JSON. Try again.", is_error=True), None
    try:
        args = tool.spec.input_model.model_validate(call.arguments or {})
    except ValidationError as e:
        return ToolResult(call.id, call.name, f"Invalid arguments: {e.errors(include_url=False)}", is_error=True), None
    outcome = await tool.impl(ctx, args)
    out = outcome.output if isinstance(outcome.output, str) else json.dumps(outcome.output, default=str)
    return ToolResult(call.id, call.name, out, is_error=outcome.is_error), outcome.summary
