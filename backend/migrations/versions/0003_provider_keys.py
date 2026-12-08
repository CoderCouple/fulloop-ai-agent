"""user provider API keys (bring your own key)

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-08
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: str | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "interview_provider_keys",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("user_id", sa.String(length=64), nullable=False),
        sa.Column("provider", sa.String(length=40), nullable=False),
        sa.Column("encrypted_key", sa.Text(), nullable=False),
        sa.Column("key_hint", sa.String(length=40), nullable=False),
        sa.Column("model", sa.String(length=120), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.Column("last_verified_at", sa.DateTime(), nullable=True),
        sa.UniqueConstraint("user_id", "provider", name="uq_provider_keys_user_provider"),
    )
    op.create_index("ix_interview_provider_keys_user_id", "interview_provider_keys", ["user_id"])
    # Same as every other table: only the backend may read it (no Supabase REST access).
    if op.get_bind().dialect.name == "postgresql":
        op.execute('ALTER TABLE "interview_provider_keys" ENABLE ROW LEVEL SECURITY')


def downgrade() -> None:
    op.drop_index("ix_interview_provider_keys_user_id", table_name="interview_provider_keys")
    op.drop_table("interview_provider_keys")
