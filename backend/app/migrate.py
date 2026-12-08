"""Run Alembic migrations programmatically on startup (AUTO_MIGRATE)."""

from __future__ import annotations

import logging
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect
from sqlalchemy.engine import Connection

log = logging.getLogger(__name__)

BACKEND_DIR = Path(__file__).resolve().parent.parent
BASELINE = "0001"


def alembic_config(database_url: str | None = None) -> Config:
    cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND_DIR / "migrations"))
    if database_url:
        cfg.attributes["database_url"] = database_url
    return cfg


def upgrade_head(connection: Connection) -> None:
    """Upgrade to head on an open sync connection.

    Databases created before migrations existed (tables present, no alembic_version) are stamped at
    the baseline first, so only the newer revisions run.
    """
    cfg = alembic_config()
    cfg.attributes["connection"] = connection
    tables = set(inspect(connection).get_table_names())
    if "interview_sessions" in tables and "alembic_version" not in tables:
        log.info("existing schema without alembic_version: stamping baseline %s", BASELINE)
        command.stamp(cfg, BASELINE)
    command.upgrade(cfg, "head")
