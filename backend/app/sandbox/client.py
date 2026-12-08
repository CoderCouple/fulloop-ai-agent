"""Run candidate code: remote sandbox service (production), local runner (dev), or disabled."""

from __future__ import annotations

import asyncio
import logging
import os
import sys
from pathlib import Path

import httpx

from ..config import Settings
from ..schemas import RunResult

log = logging.getLogger(__name__)


class SandboxError(Exception):
    """The sandbox could not run the code (unreachable, busy, bad request)."""

    def __init__(self, message: str, status: int = 503):
        super().__init__(message)
        self.message = message
        self.status = status


class SandboxDisabled(SandboxError):
    def __init__(self, message: str = "Code execution is disabled on this server."):
        super().__init__(message, status=503)


def _local_runner():
    try:
        from sandbox_service import runner
    except ImportError:
        sys.path.insert(0, str(Path(__file__).resolve().parents[2]))  # backend/
        from sandbox_service import runner
    return runner


async def run_code(settings: Settings, language: str, code: str, stdin: str = "") -> RunResult:
    mode = settings.sandbox_mode
    if mode == "off":
        raise SandboxDisabled()

    if mode == "local":
        if settings.env == "production":
            raise SandboxDisabled("SANDBOX_MODE=local is not allowed in production.")
        log.warning("Running candidate code with the LOCAL sandbox runner (development only).")
        runner = _local_runner()
        try:
            out = await asyncio.to_thread(runner.run, language, code, stdin)
        except runner.SandboxBusy as e:
            raise SandboxError(str(e), status=429) from e
        except (runner.UnsupportedLanguage, runner.ToolchainMissing) as e:
            raise SandboxError(str(e), status=400) from e
        return RunResult(
            stdout=out.stdout,
            stderr=out.stderr,
            exit_code=out.exit_code,
            time_ms=out.time_ms,
            timed_out=out.timed_out,
            compile_error=out.compile_error,
        )

    headers = {}
    token = os.getenv("SANDBOX_TOKEN")
    if token:
        headers["X-Sandbox-Token"] = token
    try:
        async with httpx.AsyncClient(timeout=settings.sandbox_timeout_s + 10) as client:
            resp = await client.post(
                f"{settings.sandbox_url.rstrip('/')}/run",
                json={"language": language, "code": code, "stdin": stdin},
                headers=headers,
            )
    except httpx.HTTPError as e:
        raise SandboxError(f"Code sandbox is unreachable ({e.__class__.__name__}).") from e
    if resp.status_code == 429:
        raise SandboxError("The code sandbox is busy. Try again in a moment.", status=429)
    if resp.status_code == 400:
        raise SandboxError(resp.json().get("detail", "Bad sandbox request."), status=400)
    if resp.status_code != 200:
        raise SandboxError(f"Code sandbox error ({resp.status_code}).")
    return RunResult.model_validate(resp.json())
