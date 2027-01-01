"""Run a session operation in the background and stream its events as SSE.

The operation keeps running if the client disconnects (the turn is saved either way); the
stream just stops being read. One operation per session at a time, enforced with a DB lock so
it also works across multiple backend instances.
"""

from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import AsyncIterator, Awaitable, Callable
from datetime import UTC, datetime, timedelta

from fastapi import HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import or_, update

from ..config import Settings
from ..db import Database, InterviewSession
from ..engine.context import TurnContext
from ..llm.base import LLMError
from ..provider_keys import resolve_provider, server_key_allowed

log = logging.getLogger(__name__)

_DONE = object()
_tasks: set[asyncio.Task] = set()  # keep strong refs so background turns aren't GC'd
HEARTBEAT_S = 15
LOCK_STALE_AFTER = timedelta(minutes=10)


def encode(event: str, data: dict) -> bytes:
    return f"event: {event}\ndata: {json.dumps(data, default=str)}\n\n".encode()


async def acquire(db: Database, session_id: str) -> bool:
    now = datetime.now(UTC)
    async with db.sessionmaker() as s:
        res = await s.execute(
            update(InterviewSession)
            .where(
                InterviewSession.id == session_id,
                or_(InterviewSession.turn_locked_at.is_(None), InterviewSession.turn_locked_at < now - LOCK_STALE_AFTER),
            )
            .values(turn_locked_at=now)
        )
        await s.commit()
        return res.rowcount == 1


async def release(db: Database, session_id: str) -> None:
    async with db.sessionmaker() as s:
        await s.execute(update(InterviewSession).where(InterviewSession.id == session_id).values(turn_locked_at=None))
        await s.commit()


async def stream_operation(
    db: Database,
    settings: Settings,
    session_id: str,
    op: Callable[[TurnContext], Awaitable[None]],
) -> StreamingResponse:
    if not await acquire(db, session_id):
        raise HTTPException(409, detail={"code": "busy", "message": "The interviewer is still responding. Wait for it to finish."})

    queue: asyncio.Queue = asyncio.Queue()

    async def emit(event: str, data: dict) -> None:
        await queue.put((event, data))

    async def runner() -> None:
        try:
            async with db.sessionmaker() as dbs:
                session = await dbs.get(InterviewSession, session_id)
                assert session is not None
                from ..db import load_history

                try:
                    # The session's owner selects the key: their own, else the server's.
                    provider = await resolve_provider(dbs, settings, session.user_id, session.provider, session.model, allow_server=server_key_allowed(settings, session))
                    ctx = TurnContext(
                        settings=settings,
                        db=dbs,
                        session=session,
                        provider=provider,
                        emit=emit,
                        history=await load_history(dbs, session_id),
                    )
                    await op(ctx)
                    await dbs.commit()
                    await emit("done", {"messageId": None, "status": session.status})
                except LLMError as e:
                    await dbs.rollback()
                    log.warning("session %s operation failed: %s", session_id, e.message)
                    await emit("error", {"code": e.code, "message": e.message})
                except Exception:
                    await dbs.rollback()
                    log.exception("session %s operation crashed", session_id)
                    await emit("error", {"code": "internal", "message": "Something went wrong. Please try again."})
        finally:
            await release(db, session_id)
            await queue.put(_DONE)

    task = asyncio.create_task(runner())
    _tasks.add(task)
    task.add_done_callback(_tasks.discard)

    async def body() -> AsyncIterator[bytes]:
        while True:
            try:
                item = await asyncio.wait_for(queue.get(), timeout=HEARTBEAT_S)
            except TimeoutError:
                yield b": ping\n\n"
                continue
            if item is _DONE:
                return
            event, data = item
            yield encode(event, data)

    return StreamingResponse(
        body(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no", "Connection": "keep-alive"},
    )
