import httpx
import pytest

from app.config import Settings
from app.sandbox.client import SandboxDisabled, SandboxError, run_code


async def test_local_mode_runs():
    res = await run_code(Settings(sandbox_mode="local", env="development"), "python", "print('hi')")
    assert res.stdout.strip() == "hi" and res.exit_code == 0


async def test_off_mode_raises():
    with pytest.raises(SandboxDisabled):
        await run_code(Settings(sandbox_mode="off"), "python", "print(1)")


async def test_local_refused_in_production():
    with pytest.raises(SandboxDisabled):
        await run_code(Settings(sandbox_mode="local", env="production"), "python", "print(1)")


async def test_remote_unreachable_maps_to_sandbox_error():
    with pytest.raises(SandboxError):
        await run_code(Settings(sandbox_mode="remote", sandbox_url="http://127.0.0.1:9", sandbox_timeout_s=1), "python", "print(1)")


async def test_remote_success(monkeypatch):
    def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers.get("X-Sandbox-Token") == "tok"
        return httpx.Response(200, json={"stdout": "ok\n", "stderr": "", "exitCode": 0, "timeMs": 5, "timedOut": False, "compileError": None})

    monkeypatch.setenv("SANDBOX_TOKEN", "tok")
    real = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kw: real(transport=httpx.MockTransport(handler), **kw))
    res = await run_code(Settings(sandbox_mode="remote", sandbox_url="http://sandbox:8100"), "python", "print('ok')")
    assert res.stdout == "ok\n" and res.exit_code == 0
