"""server key usage (free interviews on the server's keys)

Revision ID: 0006
Revises: 0005
Create Date: 2026-12-31

"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0006"
down_revision: str | None = "0005"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "interview_server_key_usage",
        sa.Column("user_id", sa.String(length=64), primary_key=True),
        sa.Column("sessions_used", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
    )
    # Same as every other table: only the backend may read it (no Supabase REST access).
    if op.get_bind().dialect.name == "postgresql":
        op.execute('ALTER TABLE "interview_server_key_usage" ENABLE ROW LEVEL SECURITY')


def downgrade() -> None:
    op.drop_table("interview_server_key_usage")
