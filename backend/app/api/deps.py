from __future__ import annotations

import time
from collections import defaultdict, deque
from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends, HTTPException, Request, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from ..auth import User
from ..config import Settings, get_settings
from ..db import Database, InterviewSession, get_session_for_user
from ..ingest import IngestError, extract_text


def get_database(request: Request) -> Database:
    return request.app.state.db


async def get_dbs(db: Annotated[Database, Depends(get_database)]) -> AsyncIterator[AsyncSession]:
    async with db.sessionmaker() as s:
        yield s


DB = Annotated[Database, Depends(get_database)]
DBS = Annotated[AsyncSession, Depends(get_dbs)]
SettingsDep = Annotated[Settings, Depends(get_settings)]


def not_found() -> HTTPException:
    return HTTPException(404, detail={"code": "not_found", "message": "Interview not found."})


async def owned_session(session_id: str, user: User, dbs: DBS) -> InterviewSession:
    row = await get_session_for_user(dbs, session_id, user.id)
    if row is None:
        raise not_found()
    return row


Owned = Annotated[InterviewSession, Depends(owned_session)]


class RateLimiter:
    """Per-user sliding window for expensive endpoints (single instance; good enough for v1)."""

    def __init__(self) -> None:
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, per_minute: int) -> None:
        now = time.monotonic()
        q = self.hits[key]
        while q and now - q[0] > 60:
            q.popleft()
        if len(q) >= per_minute:
            raise HTTPException(429, detail={"code": "rate_limited", "message": "Too many requests. Slow down a little."})
        q.append(now)


limiter = RateLimiter()


def rate_limited(user: User, settings: SettingsDep) -> None:
    limiter.check(user.id, settings.rate_limit_per_minute)


RateLimited = Depends(rate_limited)


async def read_resume_upload(file: UploadFile, settings: Settings) -> tuple[str, bool]:
    """Size-check an uploaded résumé and extract its text (shared by ingest and saved résumés)."""
    limit = settings.max_upload_mb * 1024 * 1024
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(413, detail={"code": "too_large", "message": f"Files must be {settings.max_upload_mb} MB or smaller."})
    try:
        return extract_text(file.filename or "", data, settings.max_resume_chars)
    except IngestError as e:
        raise HTTPException(400, detail={"code": "bad_file", "message": str(e)}) from e
