"""Saved résumés: upload once, reuse across sessions.

Only the extracted text is stored (never the original file), so this works the same hosted and
self-hosted. The same text is saved once per user; re-uploading it just renames and touches it.
"""

from __future__ import annotations

import hashlib
from datetime import UTC, datetime
from pathlib import PurePath

from fastapi import APIRouter, File, HTTPException, Response, UploadFile
from sqlalchemy import delete, func, select

from ..auth import User
from ..db import SavedResume as SavedResumeRow
from ..db import get_resume_for_user
from ..schemas import SavedResume, SavedResumeRename, SavedResumeSummary
from .deps import DBS, RateLimited, SettingsDep, read_resume_upload

router = APIRouter(prefix="/resumes")


def _aware(dt: datetime | None) -> datetime | None:
    return dt.replace(tzinfo=UTC) if dt is not None and dt.tzinfo is None else dt


def _summary(row: SavedResumeRow) -> SavedResumeSummary:
    return SavedResumeSummary(
        id=row.id, name=row.name, chars=row.chars, created_at=_aware(row.created_at), last_used_at=_aware(row.last_used_at),
    )


def _full(row: SavedResumeRow, truncated: bool = False) -> SavedResume:
    return SavedResume(**_summary(row).model_dump(), text=row.text, truncated=truncated)


def _name(filename: str | None) -> str:
    return PurePath(filename or "").stem.strip()[:200] or "Résumé"


async def _owned(dbs, resume_id: str, user_id: str) -> SavedResumeRow:
    row = await get_resume_for_user(dbs, resume_id, user_id)
    if row is None:
        raise HTTPException(404, detail={"code": "not_found", "message": "Résumé not found."})
    return row


@router.get("", response_model=list[SavedResumeSummary])
async def list_resumes(user: User, dbs: DBS) -> list[SavedResumeSummary]:
    R = SavedResumeRow
    rows = await dbs.scalars(select(R).where(R.user_id == user.id).order_by(func.coalesce(R.last_used_at, R.created_at).desc()))
    return [_summary(r) for r in rows]


@router.post("", response_model=SavedResume, dependencies=[RateLimited])
async def save_resume(user: User, dbs: DBS, settings: SettingsDep, file: UploadFile = File(...)) -> SavedResume:
    text, truncated = await read_resume_upload(file, settings)
    digest = hashlib.sha256(text.encode()).hexdigest()
    R = SavedResumeRow
    now = datetime.now(UTC)
    row = await dbs.scalar(select(R).where(R.user_id == user.id, R.text_sha256 == digest))
    if row is None:
        count = await dbs.scalar(select(func.count()).select_from(R).where(R.user_id == user.id)) or 0
        if count >= settings.max_saved_resumes:
            raise HTTPException(409, detail={
                "code": "resume_limit",
                "message": f"You can save up to {settings.max_saved_resumes} résumés. Delete one in Settings first.",
            })
        row = R(user_id=user.id, text=text, chars=len(text), text_sha256=digest, created_at=now)
        dbs.add(row)
    row.name, row.last_used_at = _name(file.filename), now
    await dbs.commit()
    return _full(row, truncated)


@router.get("/{resume_id}", response_model=SavedResume)
async def get_resume(resume_id: str, user: User, dbs: DBS) -> SavedResume:
    row = await _owned(dbs, resume_id, user.id)
    row.last_used_at = datetime.now(UTC)
    await dbs.commit()
    return _full(row)


@router.patch("/{resume_id}", response_model=SavedResumeSummary)
async def rename_resume(resume_id: str, body: SavedResumeRename, user: User, dbs: DBS) -> SavedResumeSummary:
    row = await _owned(dbs, resume_id, user.id)
    name = body.name.strip()
    if not name:
        raise HTTPException(400, detail={"code": "invalid_name", "message": "Give the résumé a name."})
    row.name = name
    await dbs.commit()
    return _summary(row)


@router.delete("/{resume_id}", status_code=204)
async def delete_resume(resume_id: str, user: User, dbs: DBS) -> Response:
    row = await _owned(dbs, resume_id, user.id)
    await dbs.delete(row)
    await dbs.commit()
    return Response(status_code=204)


@router.delete("", status_code=204)
async def delete_all_resumes(user: User, dbs: DBS) -> Response:
    await dbs.execute(delete(SavedResumeRow).where(SavedResumeRow.user_id == user.id))
    await dbs.commit()
    return Response(status_code=204)
