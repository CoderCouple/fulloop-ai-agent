# Code execution sandbox

This service runs candidate code for coding interviews. It's a separate container that only the backend can reach. Never expose it publicly.

- `POST /run` takes `{language, code, stdin, timeoutMs?}` and returns `{stdout, stderr, exitCode, timeMs, timedOut, compileError}`.
  - It requires the `X-Sandbox-Token` header when `SANDBOX_TOKEN` is set.
  - It returns 429 when every worker is busy for more than 5s.
- `GET /health` returns `{status, languages}`.

Supported languages: python 3.12, javascript (node 22), typescript (tsx), java 21, cpp (g++ `-O2 -std=c++20`), go 1.23.

## Per-run limits (`runner.py`)

| Limit | Value |
|---|---|
| Wall clock | 10s for the run, 15s for compiling (45s for Go, because a cold std-library build is slow) |
| CPU (`RLIMIT_CPU`) | 5s for the run, 15s for compiling |
| Address space (`RLIMIT_AS`) | 512 MB for python and cpp. Not set for java, node and go, which reserve large amounts of virtual memory; see below |
| File size / open files | 10 MB / 64 (256 while compiling) |
| Processes (`RLIMIT_NPROC`) | see below |
| Output | stdout and stderr capped at 64 KB each. The process group is killed when the cap is hit |

Other protections on every run:
- A fresh temp directory, deleted afterwards.
- A scrubbed environment and absolute toolchain paths.
- A new session, with the whole process group killed on timeout.

**Memory for java, node and go** is bounded by `-Xmx256m`, `--max-old-space-size=256` and `GOMEMLIMIT=256MiB`, plus the container memory limit. `RLIMIT_AS` would stop those runtimes from starting at all.

**Processes and users.** The image runs as the non-root user `sandbox`, so every run shares that uid. `RLIMIT_NPROC` counts all processes of a uid, so it's set to `SANDBOX_NPROC=512`, shared across runs. The compose `pids_limit` is the hard cap.

For stronger isolation, run the service as root with `cap_add: [SETUID, SETGID, KILL]` (after `cap_drop: ALL`). Each worker slot then runs code as its own uid (`SANDBOX_UID_BASE` + slot), with a per-run `RLIMIT_NPROC` of 64.

**Go builds** use a per-run `GOCACHE`. Sharing a cache between runs under one uid would let one run poison another's compiled packages. The cost is a slower first compile.

**Known limitation:** rlimits are applied in a `preexec_fn`. Python documents that this is not fully safe in a threaded parent (child deadlock risk before `exec`). The service keeps the threaded window small. A future version could switch to `prlimit` in the command line on Linux.

## Docker Compose hardening (required)

```yaml
services:
  sandbox:
    build:
      context: ./backend
      dockerfile: sandbox_service/Dockerfile
    environment:
      SANDBOX_TOKEN: ${SANDBOX_TOKEN}
    networks: [sandbox_net]          # internal-only network shared with the backend
    read_only: true
    tmpfs:
      - /tmp:size=256m,mode=1777,exec
    cap_drop: [ALL]
    security_opt:
      - no-new-privileges:true       # default seccomp profile stays enabled
    pids_limit: 256
    mem_limit: 1g
    cpus: 1
    restart: unless-stopped

networks:
  sandbox_net:
    internal: true                   # no route to the internet
```

The backend joins `sandbox_net` (plus its normal network) and calls `http://sandbox:8100` with the same `SANDBOX_TOKEN`. If the backend runs elsewhere, use `network_mode: none` only when the backend reaches the sandbox over a unix socket. Otherwise keep the internal network.

`/tmp` must allow `exec`, because compiled C++, Java and Go binaries run from the per-run temp directory.

## Local development

You don't need the container for local development. Set `SANDBOX_MODE=local` in the backend, and it calls `runner.run` directly using whatever toolchains are on the machine. This is for development only: it's refused when `ENV=production`, and macOS doesn't enforce `RLIMIT_AS`.

## Tests

```bash
cd backend
.venv/bin/python -m pytest sandbox_service/tests -q
```

Tests for a language are skipped when its toolchain isn't installed. The memory-hog and fork-bomb tests run only on Linux.
