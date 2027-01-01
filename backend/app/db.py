"""Persistence: SQLAlchemy async models + repository helpers.

Production/local: Supabase Postgres (asyncpg). Tests: SQLite (aiosqlite).
Every table carries `user_id` (the Supabase Auth user) and every query filters on it.
"""

from __future__ import annotations

import json
import uuid
from collections.abc import AsyncIterator
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import JSON, Float, ForeignKey, Integer, String, Text, UniqueConstraint, select, text
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from .llm.base import AgentMessage


def utcnow() -> datetime:
    return datetime.now(UTC)


class Base(DeclarativeBase):
    type_annotation_map = {dict[str, Any]: JSON, list[Any]: JSON}


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(64), index=True)
    created_at: Mapped[datetime] = mapped_column(default=utcnow)
    started_at: Mapped[datetime | None]
    ended_at: Mapped[datetime | None]
    status: Mapped[str] = mapped_column(String(20), default="preparing")
    error: Mapped[str | None] = mapped_column(Text)

    interview_type: Mapped[str] = mapped_column(String(20))
    mode: Mapped[str] = mapped_column(String(10))
    role: Mapped[str] = mapped_column(String(200))
    level: Mapped[str] = mapped_column(String(10))
    focus: Mapped[str | None] = mapped_column(Text)
    num_questions: Mapped[int] = mapped_column(Integer)
    time_limit_min: Mapped[int] = mapped_column(Integer)
    language: Mapped[str | None] = mapped_column(String(20))
    question_id: Mapped[str | None] = mapped_column(String(64))
    resume_text: Mapped[str | None] = mapped_column(Text)
    jd_text: Mapped[str | None] = mapped_column(Text)

    provider: Mapped[str] = mapped_column(String(40))
    model: Mapped[str] = mapped_column(String(120))
    preset_id: Mapped[str | None] = mapped_column(String(64))
    company_id: Mapped[str | None] = mapped_column(String(64))

    # Agent outputs
    resume_analysis: Mapped[dict[str, Any] | None]
    custom_metrics: Mapped[list[Any] | None]
    plan: Mapped[dict[str, Any] | None]
    system_prompt: Mapped[str | None] = mapped_column(Text)  # frozen once the interview starts

    # Live state
    current_question: Mapped[int] = mapped_column(Integer, default=0)  # 1-based; 0 = not started
    phase: Mapped[str | None] = mapped_column(String(20))
    hints: Mapped[dict[str, Any]] = mapped_column(default=dict)  # question_id -> hints given
    question_status: Mapped[dict[str, Any]] = mapped_column(default=dict)  # question_id -> done|skipped
    phase_times: Mapped[dict[str, Any]] = mapped_column(default=dict)  # coding phase -> ISO time entered
    flags: Mapped[dict[str, Any]] = mapped_column(default=dict)  # misc state (warnings sent, question start seq)
    turn_locked_at: Mapped[datetime | None]  # set while a turn/grading runs (works across instances)
    code: Mapped[str | None] = mapped_column(Text)
    code_language: Mapped[str | None] = mapped_column(String(20))
    last_run: Mapped[dict[str, Any] | None]

    input_tokens: Mapped[int] = mapped_column(Integer, default=0)
    output_tokens: Mapped[int] = mapped_column(Integer, default=0)
    cost_usd: Mapped[float] = mapped_column(Float, default=0.0)

    report: Mapped[dict[str, Any] | None]
    overall_score: Mapped[float | None]
    verdict: Mapped[str | None] = mapped_column(String(20))


class Message(Base):
    """Append-only agent history. `visible` rows are shown in the transcript."""

    __tablename__ = "interview_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("interview_sessions.id", ondelete="CASCADE"), index=True)
    seq: Mapped[int] = mapped_column(Integer)
    role: Mapped[str] = mapped_column(String(10))  # user | assistant | tool
    content: Mapped[str] = mapped_column(Text, default="")
    visible: Mapped[bool] = mapped_column(default=True)
    payload: Mapped[str] = mapped_column(Text)  # AgentMessage JSON (incl. provider raw content)
    created_at: Mapped[datetime] = mapped_column(default=utcnow)


class Observation(Base):
    __tablename__ = "interview_observations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("interview_sessions.id", ondelete="CASCADE"), index=True)
    question_id: Mapped[str] = mapped_column(String(64))
    dimension: Mapped[str] = mapped_column(String(64))
    signal: Mapped[str] = mapped_column(String(10))
    evidence: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(default=utcnow)


class AnswerEvaluation(Base):
    __tablename__ = "interview_answer_evaluations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("interview_sessions.id", ondelete="CASCADE"), index=True)
    question_id: Mapped[str] = mapped_column(String(64))
    data: Mapped[dict[str, Any]]
    created_at: Mapped[datetime] = mapped_column(default=utcnow)


class CodeSnapshot(Base):
    __tablename__ = "interview_code_snapshots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("interview_sessions.id", ondelete="CASCADE"), index=True)
    language: Mapped[str] = mapped_column(String(20))
    code: Mapped[str] = mapped_column(Text)
    stdout: Mapped[str] = mapped_column(Text, default="")
    stderr: Mapped[str] = mapped_column(Text, default="")
    exit_code: Mapped[int | None]
    created_at: Mapped[datetime] = mapped_column(default=utcnow)


class ProviderKey(Base):
    """A user's own LLM provider API key, encrypted at rest (see secrets_box)."""

    __tablename__ = "interview_provider_keys"
    __table_args__ = (UniqueConstraint("user_id", "provider", name="uq_provider_keys_user_provider"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(String(64), index=True)
    provider: Mapped[str] = mapped_column(String(40))
    encrypted_key: Mapped[str] = mapped_column(Text)
    key_hint: Mapped[str] = mapped_column(String(40))
    model: Mapped[str | None] = mapped_column(String(120))
    created_at: Mapped[datetime] = mapped_column(default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(default=utcnow)
    last_verified_at: Mapped[datetime | None]


class ServerKeyUsage(Base):
    """How many interviews a user has started on the server's API keys (the free allowance)."""

    __tablename__ = "interview_server_key_usage"

    user_id: Mapped[str] = mapped_column(String(64), primary_key=True)
    sessions_used: Mapped[int] = mapped_column(Integer, default=0)
    updated_at: Mapped[datetime] = mapped_column(default=utcnow)


class SavedResume(Base):
    """A résumé the user saved for reuse across sessions. Extracted text only; the file isn't kept."""

    __tablename__ = "interview_resumes"
    __table_args__ = (UniqueConstraint("user_id", "text_sha256", name="uq_resumes_user_text"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(64), index=True)
    name: Mapped[str] = mapped_column(String(200))
    text: Mapped[str] = mapped_column(Text)
    chars: Mapped[int] = mapped_column(Integer)
    text_sha256: Mapped[str] = mapped_column(String(64))
    created_at: Mapped[datetime] = mapped_column(default=utcnow)
    last_used_at: Mapped[datetime | None]


class AgentStep(Base):
    """Trace of every model call / tool call, for debugging and cost."""

    __tablename__ = "interview_agent_steps"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("interview_sessions.id", ondelete="CASCADE"), index=True)
    agent: Mapped[str] = mapped_column(String(30))
    step: Mapped[int] = mapped_column(Integer, default=0)
    tool_name: Mapped[str | None] = mapped_column(String(64))
    input_tokens: Mapped[int] = mapped_column(Integer, default=0)
    output_tokens: Mapped[int] = mapped_column(Integer, default=0)
    latency_ms: Mapped[int] = mapped_column(Integer, default=0)
    error: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(default=utcnow)


TABLES = [t.name for t in Base.metadata.sorted_tables]


class Database:
    def __init__(self, url: str):
        kwargs: dict[str, Any] = {}
        if url.startswith("postgresql"):
            # Supabase's transaction pooler doesn't support prepared statements.
            kwargs["connect_args"] = {"statement_cache_size": 0}
            kwargs["pool_pre_ping"] = True
        self.engine: AsyncEngine = create_async_engine(url, **kwargs)
        self.sessionmaker = async_sessionmaker(self.engine, expire_on_commit=False)

    async def init(self, auto_migrate: bool = True) -> None:
        async with self.engine.begin() as conn:
            if auto_migrate:
                from .migrate import upgrade_head  # Alembic migrations (also enable RLS on Postgres)

                await conn.run_sync(upgrade_head)
                return
            if conn.dialect.name != "sqlite":
                return  # Postgres without AUTO_MIGRATE: run `alembic upgrade head` yourself
            await conn.run_sync(Base.metadata.create_all)
            if conn.dialect.name == "postgresql":
                # Supabase exposes `public` through its REST API with the anon key. RLS with no
                # policies makes these tables reachable only through this backend.
                for t in TABLES:
                    await conn.execute(text(f'ALTER TABLE "{t}" ENABLE ROW LEVEL SECURITY'))

    async def close(self) -> None:
        await self.engine.dispose()

    async def session(self) -> AsyncIterator[AsyncSession]:
        async with self.sessionmaker() as s:
            yield s


# ---------- repository helpers ----------


async def get_session_for_user(db: AsyncSession, session_id: str, user_id: str) -> InterviewSession | None:
    row = await db.get(InterviewSession, session_id)
    return row if row is not None and row.user_id == user_id else None


async def get_resume_for_user(db: AsyncSession, resume_id: str, user_id: str) -> SavedResume | None:
    row = await db.get(SavedResume, resume_id)
    return row if row is not None and row.user_id == user_id else None


async def load_history(db: AsyncSession, session_id: str) -> list[AgentMessage]:
    rows = await db.scalars(select(Message).where(Message.session_id == session_id).order_by(Message.seq))
    return [AgentMessage.from_json(r.payload) for r in rows]


async def append_message(db: AsyncSession, session_id: str, msg: AgentMessage, visible: bool, display: str | None = None) -> Message:
    seq = (await db.scalar(select(Message.seq).where(Message.session_id == session_id).order_by(Message.seq.desc()).limit(1))) or 0
    row = Message(
        session_id=session_id,
        seq=seq + 1,
        role=msg.role,
        content=display if display is not None else msg.content,
        visible=visible and bool(display if display is not None else msg.content),
        payload=msg.to_json(),
    )
    db.add(row)
    await db.flush()
    return row


async def visible_messages(db: AsyncSession, session_id: str) -> list[Message]:
    rows = await db.scalars(
        select(Message).where(Message.session_id == session_id, Message.visible.is_(True)).order_by(Message.seq)
    )
    return list(rows)


def dumps(obj: Any) -> str:
    return json.dumps(obj, default=str)
