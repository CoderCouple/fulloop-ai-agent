"""Per-request context shared by the orchestrator, agent loop and tools."""

from __future__ import annotations

import asyncio
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm.attributes import flag_modified

from ..config import Settings
from ..db import AgentStep, InterviewSession, append_message
from ..llm.base import AgentMessage, LLMProvider, Usage
from ..pricing import cost_usd
from ..schemas import Progress, PublicQuestion

Emit = Callable[[str, dict], Awaitable[None]]


def follow_up_counts(session, min_required: int) -> tuple[int, int | None]:
    """(follow-ups answered on the current question, required minimum) for resume/JD rounds.

    Each visible candidate answer on a question bumps flags["answers_<qid>"]; the first answer is the
    main answer, the rest are follow-ups.
    """
    if session.interview_type != "resume_jd":
        return 0, None
    questions = (session.plan or {}).get("questions", [])
    i = session.current_question
    if not 1 <= i <= len(questions):
        return 0, min_required
    answers = int((session.flags or {}).get(f"answers_{questions[i - 1]['id']}", 0))
    return max(0, answers - 1), min_required


@dataclass
class TurnContext:
    settings: Settings
    db: AsyncSession
    session: InterviewSession
    provider: LLMProvider
    emit: Emit
    history: list[AgentMessage] = field(default_factory=list)
    pending_skip: bool = False
    background: list[asyncio.Task] = field(default_factory=list)

    # ---- plan helpers ----

    @property
    def plan(self) -> dict:
        return self.session.plan or {"questions": []}

    @property
    def questions(self) -> list[dict]:
        return self.plan["questions"]

    def current_question(self) -> dict | None:
        i = self.session.current_question
        return self.questions[i - 1] if 1 <= i <= len(self.questions) else None

    def elapsed_s(self) -> int:
        if not self.session.started_at:
            return 0
        started = self.session.started_at
        if started.tzinfo is None:
            started = started.replace(tzinfo=UTC)
        return int((datetime.now(UTC) - started).total_seconds())

    def progress(self) -> Progress:
        q = self.current_question()
        done, required = follow_up_counts(self.session, self.settings.min_follow_ups_resume_jd)
        return Progress(
            follow_ups=done,
            follow_ups_required=required,
            current=self.session.current_question,
            total=len(self.questions),
            phase=self.session.phase,
            hints_used=int((self.session.hints or {}).get(q["id"], 0)) if q else 0,
            elapsed_s=self.elapsed_s(),
            time_limit_s=self.session.time_limit_min * 60,
        )

    def public_question(self) -> PublicQuestion | None:
        q = self.current_question()
        if not q:
            return None
        return PublicQuestion(
            id=q["id"],
            index=self.session.current_question,
            total=len(self.questions),
            title=q.get("title", ""),
            prompt_markdown=q.get("prompt", ""),
            difficulty=q.get("difficulty"),
            starter_code=q.get("starter_code") or {},
        )

    # ---- mutation helpers ----

    def touch(self, *attrs: str) -> None:
        """Mark JSON columns as modified after in-place changes."""
        for a in attrs:
            flag_modified(self.session, a)

    async def append(self, msg: AgentMessage, visible: bool = True, display: str | None = None) -> int:
        self.history.append(msg)
        row = await append_message(self.db, self.session.id, msg, visible, display)
        return row.id

    async def track(self, agent: str, usage: Usage, step: int = 0, tool: str | None = None, started: float | None = None, error: str | None = None, model: str | None = None) -> None:
        self.session.input_tokens += usage.input_tokens
        self.session.output_tokens += usage.output_tokens
        self.session.cost_usd = (self.session.cost_usd or 0) + cost_usd(model or self.session.model, usage)
        self.db.add(
            AgentStep(
                session_id=self.session.id,
                agent=agent,
                step=step,
                tool_name=tool,
                input_tokens=usage.input_tokens,
                output_tokens=usage.output_tokens,
                latency_ms=int((time.monotonic() - started) * 1000) if started else 0,
                error=error,
            )
        )

    async def emit_progress(self) -> None:
        await self.emit("progress", self.progress().model_dump(by_alias=True))

    async def emit_question(self) -> None:
        q = self.public_question()
        if q:
            await self.emit("question", q.model_dump(by_alias=True))

    def payload(self, model: Any) -> dict:
        return model.model_dump(by_alias=True, mode="json")
