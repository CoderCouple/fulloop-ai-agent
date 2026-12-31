#!/usr/bin/env bash
# One-command local run: local AI (Ollama), local speech (Whisper + Kokoro), backend and frontend.
# No accounts, no API keys, and no audio or interview data leaves this machine.
#   ./dev.sh                 set up everything and start (first run installs and downloads models)
#   ./dev.sh --no-open       don't open the browser
#   ./dev.sh --no-ollama     skip the local LLM (use Claude/OpenAI keys or the Fake provider)
#   ./dev.sh --no-speech     skip local speech (use the browser's built-in voice features)
#   ./dev.sh --supabase      real sign-in (email, Google, GitHub) and Postgres via the local Supabase stack
#                            (needs Docker; Google/GitHub keys go in supabase/.env, see the /self-host guide)
#   OLLAMA_MODEL=qwen3:14b ./dev.sh       pick a specific model
#   BACKEND_PORT=8010 FRONTEND_PORT=5180 ./dev.sh
# Without --supabase, sign-in is off and data lives in backend/data/dev.db. You can still add a Claude or OpenAI key
# in Settings → AI providers.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"
OPEN=1
USE_OLLAMA=1
USE_SPEECH=1
USE_SUPABASE=0
for arg in "$@"; do
  case "$arg" in
    --no-open) OPEN=0 ;;
    --no-ollama) USE_OLLAMA=0 ;;
    --no-speech) USE_SPEECH=0 ;;
    --supabase) USE_SUPABASE=1 ;;
    *) echo "Unknown option: $arg"; exit 2 ;;
  esac
done

say() { printf '\033[1;35m[dev]\033[0m %s\n' "$*"; }

free_port() {  # first free port at or after $1
  python3 - "$1" <<'EOF'
import socket, sys
def busy(p):  # in use on IPv4 or IPv6 localhost (other dev servers often bind only one)
    for fam, host in ((socket.AF_INET, "127.0.0.1"), (socket.AF_INET6, "::1")):
        with socket.socket(fam) as s:
            if s.connect_ex((host, p)) == 0:
                return True
    return False
p = int(sys.argv[1])
while busy(p):
    p += 1
print(p)
EOF
}

# --- dependencies (first run only) ---
PY="$BACKEND/.venv/bin/python"
if [ ! -x "$BACKEND/.venv/bin/uvicorn" ]; then
  say "Installing backend dependencies…"
  python3 -m venv "$BACKEND/.venv"
  "$PY" -m pip install -q --upgrade pip
  "$PY" -m pip install -q -e "$BACKEND[all,dev]"
fi
if [ ! -d "$FRONTEND/node_modules" ]; then
  say "Installing frontend dependencies…"
  (cd "$FRONTEND" && npm ci --no-audit --no-fund)
fi

# --- local secret for encrypting saved API keys (kept so keys survive restarts) ---
mkdir -p "$BACKEND/data"
SECRET_FILE="$BACKEND/data/.local-secret"
if [ ! -s "$SECRET_FILE" ]; then
  python3 -c "import secrets; print(secrets.token_urlsafe(32))" > "$SECRET_FILE"
  chmod 600 "$SECRET_FILE"
fi

# --- local models (Ollama): install, start, pull a model sized for this machine ---
OLLAMA_URL="${OLLAMA_BASE_URL:-http://127.0.0.1:11434}"
OLLAMA_STARTED_PID=""
ollama_up() { curl -sf "$OLLAMA_URL/api/version" >/dev/null 2>&1; }

pick_model() {  # biggest Qwen3 that runs comfortably in this machine's memory (all support tool calling)
  local gb
  if [ "$(uname)" = Darwin ]; then gb=$(( $(sysctl -n hw.memsize) / 1073741824 ))
  else gb=$(( $(awk '/MemTotal/ {print $2}' /proc/meminfo) / 1048576 )); fi
  if   [ "$gb" -ge 48 ]; then echo "qwen3:30b"   # mixture-of-experts: strong and fast (~19 GB)
  elif [ "$gb" -ge 24 ]; then echo "qwen3:14b"   # ~9 GB
  elif [ "$gb" -ge 12 ]; then echo "qwen3:8b"    # ~5 GB
  else echo "qwen3:4b"; fi                       # ~2.5 GB
}

if [ "$USE_OLLAMA" = 1 ]; then
  if ! command -v ollama >/dev/null && ! ollama_up; then
    say "Installing Ollama (local AI runtime)…"
    if [ "$(uname)" = Darwin ] && command -v brew >/dev/null; then
      brew install ollama
    elif [ "$(uname)" = Linux ]; then
      curl -fsSL https://ollama.com/install.sh | sh
    else
      say "Install Ollama from https://ollama.com/download, then run ./dev.sh again."; exit 1
    fi
  fi
  if ! ollama_up; then
    say "Starting Ollama…"
    OLLAMA_HOST="${OLLAMA_URL#http://}" nohup ollama serve >"$BACKEND/data/ollama.log" 2>&1 &
    OLLAMA_STARTED_PID=$!
    for _ in $(seq 1 30); do ollama_up && break; sleep 1; done
    ollama_up || { say "Ollama didn't start; see backend/data/ollama.log"; exit 1; }
  fi
  OLLAMA_MODEL="${OLLAMA_MODEL:-$(pick_model)}"
  if ! OLLAMA_HOST="${OLLAMA_URL#http://}" ollama show "$OLLAMA_MODEL" >/dev/null 2>&1; then
    say "Downloading $OLLAMA_MODEL (one time; this can take a while)…"
    OLLAMA_HOST="${OLLAMA_URL#http://}" ollama pull "$OLLAMA_MODEL"
  fi
  say "Local model ready: $OLLAMA_MODEL"
  export OLLAMA_BASE_URL="$OLLAMA_URL" OLLAMA_MODEL
  export LLM_PROVIDER="${LLM_PROVIDER:-ollama}"
fi

# --- local speech: Whisper (speech-to-text) + Kokoro (text-to-speech), models in backend/data/models ---
MODELS="$BACKEND/data/models"
if [ "$USE_SPEECH" = 1 ]; then
  if ! "$PY" -c "import faster_whisper, kokoro_onnx, soundfile" 2>/dev/null; then
    say "Installing local speech…"
    "$PY" -m pip install -q -e "$BACKEND[all,dev,speech]"
  fi
  mkdir -p "$MODELS/kokoro"
  for f in kokoro-v1.0.onnx voices-v1.0.bin; do
    if [ ! -s "$MODELS/kokoro/$f" ]; then
      say "Downloading Kokoro voice model ($f)…"
      curl -fL --progress-bar -o "$MODELS/kokoro/$f.part" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
      mv "$MODELS/kokoro/$f.part" "$MODELS/kokoro/$f"
    fi
  done
  WHISPER_MODEL="${WHISPER_MODEL:-small.en}"
  if ! ls -d "$MODELS/whisper/"*"$WHISPER_MODEL"* >/dev/null 2>&1; then
    say "Downloading Whisper $WHISPER_MODEL…"
    "$PY" -c "import sys; from faster_whisper import WhisperModel; WhisperModel(sys.argv[1], device='cpu', compute_type='int8', download_root=sys.argv[2])" \
      "$WHISPER_MODEL" "$MODELS/whisper"
  fi
  say "Local speech ready: Whisper $WHISPER_MODEL + Kokoro"
  export SPEECH_MODE=local SPEECH_MODELS_DIR="$MODELS" WHISPER_MODEL
fi

# --- optional: local Supabase (Auth + Postgres) for real sign-in ---
AUTH_ENV=()
if [ "$USE_SUPABASE" = 1 ]; then
  command -v supabase >/dev/null || { say "Install the Supabase CLI: https://supabase.com/docs/guides/cli"; exit 1; }
  docker info >/dev/null 2>&1 || { say "Start Docker Desktop, then run ./dev.sh --supabase again."; exit 1; }
  if ! (cd "$ROOT" && supabase status >/dev/null 2>&1); then
    say "Starting local Supabase…"
    # The app doesn't use Supabase's REST API (the backend talks to Postgres directly).
    (cd "$ROOT" && supabase start -x postgrest)
  fi
  SB_ENV="$(cd "$ROOT" && supabase status -o env 2>/dev/null)"
  sb() { printf '%s\n' "$SB_ENV" | sed -n "s/^$1=\"\{0,1\}\([^\"]*\)\"\{0,1\}$/\1/p"; }
  SB_URL="$(sb API_URL)"; SB_KEY="$(sb PUBLISHABLE_KEY)"; [ -n "$SB_KEY" ] || SB_KEY="$(sb ANON_KEY)"
  SB_DB="$(sb DB_URL | sed 's|^postgresql://|postgresql+asyncpg://|')"
  [ -n "$SB_URL" ] && [ -n "$SB_KEY" ] || { say "Couldn't read the local Supabase URL and key (supabase status)."; exit 1; }
  AUTH_ENV=(AUTH_MODE=supabase SUPABASE_URL="$SB_URL" SUPABASE_ANON_KEY="$SB_KEY" DATABASE_URL="$SB_DB")
  say "Local Supabase ready: $SB_URL (sign-in on; Google/GitHub use the keys in supabase/.env)"
fi

BACKEND_PORT="$(free_port "${BACKEND_PORT:-8000}")"
FRONTEND_PORT="$(free_port "${FRONTEND_PORT:-5173}")"
URL="http://127.0.0.1:$FRONTEND_PORT"

# --- run both; Ctrl-C stops both ---
pids=()
cleanup() {
  trap - INT TERM EXIT
  say "Stopping…"
  # Stop the servers and their pipes/reloaders (everything in this script's process group).
  kill "${pids[@]}" ${OLLAMA_STARTED_PID:+"$OLLAMA_STARTED_PID"} 2>/dev/null || true
  pkill -TERM -g "$(ps -o pgid= $$ | tr -d ' ')" -f 'uvicorn app.main:app|vite --host' 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

(
  cd "$BACKEND"
  [ ${#AUTH_ENV[@]} -gt 0 ] && export "${AUTH_ENV[@]}"
  export AUTH_MODE="${AUTH_MODE:-none}" ENABLE_FAKE_PROVIDER="${ENABLE_FAKE_PROVIDER:-1}"
  export DATABASE_URL="${DATABASE_URL:-sqlite+aiosqlite:///./data/dev.db}"
  export SANDBOX_MODE="${SANDBOX_MODE:-local}" ALLOW_SERVER_KEYS="${ALLOW_SERVER_KEYS:-false}"
  export KEY_ENCRYPTION_SECRET="${KEY_ENCRYPTION_SECRET:-$(cat "$SECRET_FILE")}"
  export CORS_ORIGINS="${CORS_ORIGINS:-$URL}"
  exec .venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port "$BACKEND_PORT" 2>&1 | sed -u 's/^/[api] /'
) &
pids+=($!)

(
  cd "$FRONTEND"
  export API_PROXY_TARGET="http://127.0.0.1:$BACKEND_PORT"
  exec npx vite --host 127.0.0.1 --port "$FRONTEND_PORT" --strictPort 2>&1 | sed -u 's/^/[web] /'
) &
pids+=($!)

say "Starting… (backend :$BACKEND_PORT, frontend :$FRONTEND_PORT)"
for _ in $(seq 1 60); do
  curl -sf "$URL/api/v1/health" >/dev/null 2>&1 && break
  sleep 1
done
if curl -sf "$URL/api/v1/health" >/dev/null 2>&1; then
  say "Ready → $URL   (API docs: http://127.0.0.1:$BACKEND_PORT/api/docs)   Ctrl-C to stop"
  [ "$OPEN" = 1 ] && command -v open >/dev/null && open "$URL"
else
  say "Still starting; check the logs above. Open $URL when ready."
fi
wait
