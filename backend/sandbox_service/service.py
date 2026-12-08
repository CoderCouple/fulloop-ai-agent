"""Sandbox HTTP service: POST /run, GET /health.

Run: uvicorn sandbox_service.service:app --host 0.0.0.0 --port 8100
Only the backend should be able to reach it (private network) and it requires X-Sandbox-Token
when SANDBOX_TOKEN is set.
"""

from __future__ import annotations

import asyncio
import hmac
import os
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

from . import runner

app = FastAPI(title="Interview sandbox", docs_url=None, redoc_url=None, openapi_url=None)


class _Model(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class RunRequest(_Model):
    language: Literal["python", "javascript", "typescript", "java", "cpp", "go"]
    code: str = Field(max_length=100_000)
    stdin: str = Field("", max_length=20_000)
    timeout_ms: int | None = Field(None, ge=100, le=runner.RUN_TIMEOUT_MS)


class RunResponse(_Model):
    stdout: str
    stderr: str
    exit_code: int | None
    time_ms: int
    timed_out: bool
    compile_error: str | None = None


def require_token(x_sandbox_token: str | None = Header(default=None)) -> None:
    expected = os.getenv("SANDBOX_TOKEN")
    if expected and not (x_sandbox_token and hmac.compare_digest(x_sandbox_token, expected)):
        raise HTTPException(status_code=401, detail="invalid sandbox token")


@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "languages": runner.available_languages()}


@app.post("/run", response_model=RunResponse, dependencies=[Depends(require_token)])
async def run(req: RunRequest) -> RunResponse:
    try:
        out = await asyncio.to_thread(runner.run, req.language, req.code, req.stdin, req.timeout_ms)
    except runner.SandboxBusy as e:
        raise HTTPException(status_code=429, detail=str(e)) from e
    except (runner.UnsupportedLanguage, runner.ToolchainMissing) as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return RunResponse(
        stdout=out.stdout,
        stderr=out.stderr,
        exit_code=out.exit_code,
        time_ms=out.time_ms,
        timed_out=out.timed_out,
        compile_error=out.compile_error,
    )
