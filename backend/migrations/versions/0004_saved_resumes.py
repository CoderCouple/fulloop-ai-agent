"""saved résumés (extracted text, reusable across sessions)

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-22
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0004"
down_revision: str | None = "0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "interview_resumes",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("user_id", sa.String(length=64), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("chars", sa.Integer(), nullable=False),
        sa.Column("text_sha256", sa.String(length=64), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("last_used_at", sa.DateTime(), nullable=True),
        sa.UniqueConstraint("user_id", "text_sha256", name="uq_resumes_user_text"),
    )
    op.create_index("ix_interview_resumes_user_id", "interview_resumes", ["user_id"])
    # Same as every other table: only the backend may read it (no Supabase REST access).
    if op.get_bind().dialect.name == "postgresql":
        op.execute('ALTER TABLE "interview_resumes" ENABLE ROW LEVEL SECURITY')


def downgrade() -> None:
    op.drop_index("ix_interview_resumes_user_id", table_name="interview_resumes")
    op.drop_table("interview_resumes")
