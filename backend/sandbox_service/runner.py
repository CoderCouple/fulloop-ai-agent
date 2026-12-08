"""Compile and run untrusted candidate code with resource limits.

Shared by the sandbox service (production) and the backend's local dev mode.

Isolation per run:
  * fresh temp directory, removed afterwards
  * scrubbed environment, absolute toolchain paths
  * new session / process group, killed as a whole on timeout or output overflow
  * rlimits: CPU, address space, file size, open files, processes (see LIMITS)
  * stdout/stderr capped at 64 KB each
  * when the runner is root (uid-pool mode) each run gets its own unprivileged uid

Notes on address-space limits: the JVM, V8 (node) and the Go runtime reserve far more virtual
memory than they use, so RLIMIT_AS would stop them from starting. For those languages AS is not
set; memory is bounded instead by -Xmx (java), --max-old-space-size (node), GOMEMLIMIT (go) and by
the container's memory limit.
"""

from __future__ import annotations

import os
import queue
import resource
import selectors
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from collections.abc import Callable
from dataclasses import dataclass, field

LANGUAGES = ("python", "javascript", "typescript", "java", "cpp", "go")

MAX_OUTPUT = 64 * 1024
RUN_TIMEOUT_MS = 10_000
COMPILE_TIMEOUT_MS = 15_000
GO_COMPILE_TIMEOUT_MS = 45_000  # cold std-library builds are slow without a shared cache
MB = 1024 * 1024


@dataclass
class Limits:
    cpu_s: int
    address_space: int | None  # bytes; None = not limited (see module docstring)
    file_size: int = 10 * MB
    open_files: int = 64


@dataclass
class RunOutput:
    stdout: str
    stderr: str
    exit_code: int | None
    time_ms: int
    timed_out: bool
    compile_error: str | None = None
    truncated: bool = False


class SandboxBusy(Exception):
    """All workers are busy (maps to HTTP 429)."""


class UnsupportedLanguage(ValueError):
    pass


class ToolchainMissing(RuntimeError):
    pass


# ---------- toolchain discovery ----------


def _which(*names: str) -> str | None:
    for n in names:
        p = shutil.which(n)
        if p:
            return p
    return None


def _java_home() -> str | None:
    home = os.getenv("JAVA_HOME")
    if not home and sys.platform == "darwin" and os.path.exists("/usr/libexec/java_home"):
        try:
            home = subprocess.run(["/usr/libexec/java_home"], capture_output=True, text=True, timeout=5).stdout.strip() or None
        except (OSError, subprocess.SubprocessError):
            home = None
    return home if home and os.path.exists(os.path.join(home, "bin", "javac")) else None


JAVA_HOME = _java_home()


def _toolchains() -> dict[str, str | None]:
    jbin = os.path.join(JAVA_HOME, "bin") if JAVA_HOME else None
    return {
        "python": os.getenv("SANDBOX_PYTHON") or _which("python3.12", "python3") or sys.executable,
        "node": _which("node"),
        "tsx": _which("tsx"),
        "javac": os.path.join(jbin, "javac") if jbin else _which("javac"),
        "java": os.path.join(jbin, "java") if jbin else _which("java"),
        "cxx": os.getenv("SANDBOX_CXX") or _which("g++", "c++", "clang++"),
        "go": _which("go"),
    }


TOOLS = _toolchains()


def available_languages() -> list[str]:
    t = TOOLS
    have = {
        "python": bool(t["python"]),
        "javascript": bool(t["node"]),
        "typescript": bool(t["tsx"] or t["node"]),
        "java": bool(t["javac"] and t["java"]),
        "cpp": bool(t["cxx"]),
        "go": bool(t["go"]),
    }
    return [lang for lang in LANGUAGES if have[lang]]


@dataclass
class Plan:
    filename: str
    run: list[str]
    run_limits: Limits
    compile: list[str] | None = None
    compile_limits: Limits | None = None
    compile_timeout_ms: int = COMPILE_TIMEOUT_MS
    env: dict[str, str] = field(default_factory=dict)


def _plan(language: str, workdir: str) -> Plan:
    t = TOOLS
    run_mem = Limits(cpu_s=5, address_space=512 * MB)
    run_vm = Limits(cpu_s=5, address_space=None)
    compile_lim = Limits(cpu_s=15, address_space=None, file_size=128 * MB, open_files=256)  # compilers write larger objects than programs

    if language == "python":
        return Plan("main.py", [t["python"], "-I", "main.py"], run_mem)
    if language == "javascript":
        _need(t["node"], "node")
        return Plan("main.js", [t["node"], "--max-old-space-size=256", "main.js"], run_vm)
    if language == "typescript":
        if t["tsx"]:
            return Plan("main.ts", [t["tsx"], "main.ts"], run_vm, env={"NODE_OPTIONS": "--max-old-space-size=256"})
        _need(t["node"], "node")
        # Fallback: node's built-in type stripping (no enums/namespaces).
        return Plan("main.ts", [t["node"], "--experimental-strip-types", "--no-warnings", "--max-old-space-size=256", "main.ts"], run_vm)
    if language == "java":
        _need(t["javac"], "javac")
        jvm = ["-Xmx256m", "-Xss16m", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:ActiveProcessorCount=1", "-XX:MaxMetaspaceSize=128m"]
        return Plan(
            "Main.java",
            [t["java"], *jvm, "-cp", ".", "Main"],
            run_vm,
            compile=[t["javac"], "-J-Xmx512m", "-encoding", "UTF-8", "Main.java"],
            compile_limits=compile_lim,
        )
    if language == "cpp":
        _need(t["cxx"], "g++")
        return Plan("main.cpp", ["./main"], run_mem, compile=[t["cxx"], "-O2", "-std=c++20", "-o", "main", "main.cpp"], compile_limits=compile_lim)
    if language == "go":
        _need(t["go"], "go")
        cache = os.path.join(workdir, ".gocache")
        return Plan(
            "main.go",
            ["./main"],
            run_vm,
            compile=[t["go"], "build", "-o", "main", "main.go"],
            # The Go toolchain writes compiled std packages (runtime alone is >10 MB) into the
            # per-run GOCACHE, so the compile step needs a larger file-size cap than the run step.
            compile_limits=Limits(cpu_s=45, address_space=None, file_size=512 * MB, open_files=256),
            compile_timeout_ms=GO_COMPILE_TIMEOUT_MS,
            env={"GOCACHE": cache, "GOPATH": os.path.join(workdir, ".gopath"), "GOFLAGS": "-mod=mod", "GO111MODULE": "off", "GOTOOLCHAIN": "local", "GOMAXPROCS": "1", "GOMEMLIMIT": "256MiB"},
        )
    raise UnsupportedLanguage(f"Unsupported language: {language}")


def _need(path: str | None, name: str) -> None:
    if not path:
        raise ToolchainMissing(f"{name} is not installed in this sandbox")


# ---------- concurrency and uid pool ----------

_WORKERS = int(os.getenv("SANDBOX_WORKERS", "4"))
_slots: queue.Queue[int] = queue.Queue()
for _i in range(_WORKERS):
    _slots.put(_i)

_IS_ROOT = hasattr(os, "geteuid") and os.geteuid() == 0
_UID_BASE = int(os.getenv("SANDBOX_UID_BASE", "10001"))
# Per-run process limit. In uid-pool mode every run has its own uid, so 64 is per run. Otherwise
# RLIMIT_NPROC counts every process of the shared uid, so it's only applied when configured.
_NPROC = int(os.getenv("SANDBOX_NPROC", "64" if _IS_ROOT else "0")) or None


def _env(workdir: str, extra: dict[str, str]) -> dict[str, str]:
    dirs = ["/usr/local/bin", "/usr/bin", "/bin"]
    for p in TOOLS.values():
        if p:
            d = os.path.dirname(p)
            if d not in dirs:
                dirs.insert(0, d)
    env = {"PATH": ":".join(dirs), "HOME": workdir, "TMPDIR": workdir, "LANG": "C.UTF-8", "LC_ALL": "C.UTF-8", "PYTHONDONTWRITEBYTECODE": "1"}
    if JAVA_HOME:
        env["JAVA_HOME"] = JAVA_HOME
    env.update(extra)
    return env


def _preexec(limits: Limits) -> Callable[[], None]:
    def apply() -> None:
        def setr(kind: int, value: int) -> None:
            try:
                resource.setrlimit(kind, (value, value))
            except (ValueError, OSError):
                pass  # not supported on this platform (e.g. RLIMIT_AS on macOS)

        setr(resource.RLIMIT_CPU, limits.cpu_s)
        setr(resource.RLIMIT_FSIZE, limits.file_size)
        setr(resource.RLIMIT_NOFILE, limits.open_files)
        setr(resource.RLIMIT_CORE, 0)
        if limits.address_space:
            setr(resource.RLIMIT_AS, limits.address_space)
        if _NPROC and hasattr(resource, "RLIMIT_NPROC"):
            setr(resource.RLIMIT_NPROC, _NPROC)

    return apply


def _kill_group(proc: subprocess.Popen) -> None:
    try:
        os.killpg(proc.pid, signal.SIGKILL)
    except (ProcessLookupError, PermissionError):
        try:
            proc.kill()
        except ProcessLookupError:
            pass


def _exec(cmd: list[str], cwd: str, env: dict[str, str], stdin: str, timeout_ms: int, limits: Limits, uid: int | None) -> tuple[str, str, int | None, int, bool, bool]:
    """Run one process. Returns (stdout, stderr, exit_code, time_ms, timed_out, truncated)."""
    kwargs: dict = {}
    if uid is not None:
        kwargs.update(user=uid, group=uid, extra_groups=[])
    start = time.monotonic()
    proc = subprocess.Popen(
        cmd,
        cwd=cwd,
        env=env,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        start_new_session=True,
        preexec_fn=_preexec(limits),
        close_fds=True,
        **kwargs,
    )
    try:
        if stdin:
            proc.stdin.write(stdin.encode())
        proc.stdin.close()
    except (BrokenPipeError, OSError):
        pass

    bufs = {proc.stdout.fileno(): bytearray(), proc.stderr.fileno(): bytearray()}
    truncated = False
    timed_out = False
    deadline = start + timeout_ms / 1000
    sel = selectors.DefaultSelector()
    for f in (proc.stdout, proc.stderr):
        os.set_blocking(f.fileno(), False)
        sel.register(f, selectors.EVENT_READ)
    open_streams = 2
    while open_streams:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            timed_out = True
            _kill_group(proc)
            break
        for key, _ in sel.select(timeout=min(remaining, 0.25)):
            try:
                chunk = os.read(key.fd, 65536)
            except BlockingIOError:
                continue
            if not chunk:
                sel.unregister(key.fileobj)
                open_streams -= 1
                continue
            buf = bufs[key.fd]
            room = MAX_OUTPUT - len(buf)
            if room > 0:
                buf += chunk[:room]
            if len(chunk) > room:
                truncated = True
        if truncated:
            _kill_group(proc)  # no point burning CPU on output we discard
            break
    sel.close()
    try:
        proc.wait(timeout=max(0.1, deadline - time.monotonic()) if not timed_out else 2)
    except subprocess.TimeoutExpired:
        timed_out = True
        _kill_group(proc)
        proc.wait(timeout=5)
    _kill_group(proc)  # reap any background children left in the group
    elapsed = int((time.monotonic() - start) * 1000)
    for f in (proc.stdout, proc.stderr):
        f.close()
    code = proc.returncode
    if code is not None and code < 0:
        code = 128 - code  # killed by signal N -> 128+N (shell convention)
    stdout, stderr = (bytes(b).decode("utf-8", "replace") for b in bufs.values())
    if truncated:
        stderr += "\n[output truncated at 64 KB]"
    return stdout, stderr, code, elapsed, timed_out, truncated


def run(language: str, code: str, stdin: str = "", timeout_ms: int | None = None, acquire_timeout_s: float = 5.0) -> RunOutput:
    """Compile (if needed) and run `code`. Raises SandboxBusy, UnsupportedLanguage, ToolchainMissing."""
    if language not in LANGUAGES:
        raise UnsupportedLanguage(f"Unsupported language: {language}")
    run_timeout = min(timeout_ms or RUN_TIMEOUT_MS, RUN_TIMEOUT_MS)
    try:
        slot = _slots.get(timeout=acquire_timeout_s)
    except queue.Empty as e:
        raise SandboxBusy("All sandbox workers are busy") from e
    uid = _UID_BASE + slot if _IS_ROOT else None
    workdir = tempfile.mkdtemp(prefix="run-")
    try:
        os.chmod(workdir, 0o777 if uid is not None else 0o700)
        plan = _plan(language, workdir)
        with open(os.path.join(workdir, plan.filename), "w", encoding="utf-8") as fh:
            fh.write(code)
        os.chmod(os.path.join(workdir, plan.filename), 0o644)
        env = _env(workdir, plan.env)

        if plan.compile:
            out, err, rc, ms, to, _ = _exec(plan.compile, workdir, env, "", plan.compile_timeout_ms, plan.compile_limits, uid)
            if to:
                return RunOutput("", "", None, ms, True, compile_error="Compilation timed out.")
            if rc != 0:
                return RunOutput("", "", rc, ms, False, compile_error=(err or out).strip() or f"Compiler exited with code {rc}")

        out, err, rc, ms, to, trunc = _exec(plan.run, workdir, env, stdin, run_timeout, plan.run_limits, uid)
        return RunOutput(out, err, None if to else rc, ms, to, truncated=trunc)
    finally:
        shutil.rmtree(workdir, ignore_errors=True)
        _slots.put(slot)

