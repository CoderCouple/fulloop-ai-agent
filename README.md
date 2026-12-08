# Interview Practice Agent

An AI interviewer for candidates practicing coding, system design and resume/JD interviews. It probes your answers, gives graded hints, runs your code in a sandbox and ends with a detailed scorecard.

- **Design:** [docs/DESIGN.md](docs/DESIGN.md) · [Backend](docs/BACKEND_DESIGN.md) · [Frontend](docs/FRONTEND_DESIGN.md)
- **Stack:** React + shadcn/ui (frontend) · FastAPI multi‑agent backend · Supabase (Auth + Postgres) · Claude / OpenAI · isolated code sandbox · Railway for cloud

```
frontend/   React SPA (Vite, TypeScript, Tailwind v4, shadcn/ui, Monaco)
backend/    FastAPI API, agents + agent loop, LLM providers, sandbox client
backend/sandbox_service/   code execution service (separate container)
supabase/   Supabase CLI project (local Auth + Postgres)
docs/       design documents
```

## Run locally

### Prerequisites
- Python 3.12+, Node 22+, Docker Desktop (for Supabase and the sandbox image)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- An Anthropic and/or OpenAI API key

### 1. Supabase (Auth + Postgres)
```bash
supabase start          # first run pulls images; prints API URL, DB URL and keys
supabase status         # shows them again
```
Local Supabase Studio is at http://127.0.0.1:54323. Sign‑up emails go to the local inbox at http://127.0.0.1:54324.

### 2. Backend
```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -e ".[all,dev]"
# create backend/.env (see "Environment" below), then:
.venv/bin/uvicorn app.main:app --reload --port 8000
```
API docs: http://localhost:8000/api/docs. Tables are created automatically on startup, with row‑level security enabled.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev             # http://localhost:5173 (proxies /api → :8000)
```
Put the local Supabase URL and anon key in `frontend/public/config.js`. Alternatively, leave them empty and the app reads them from `GET /api/v1/config`.

### Everything in Docker
```bash
supabase start
docker compose up --build      # http://localhost:8080
```
The sandbox runs on an internal‑only network with a read‑only filesystem, all capabilities dropped and memory/PID limits.

### Quick UI preview without keys or Supabase
```bash
cd backend && AUTH_MODE=none LLM_PROVIDER=fake ENABLE_FAKE_PROVIDER=1 \
  DATABASE_URL=sqlite+aiosqlite:///./dev.db .venv/bin/uvicorn app.main:app --port 8000
cd frontend && npm run dev     # set authMode: "none" in public/config.js
```
The `fake` provider returns scripted interviewer replies. Use it for UI work only.

## Environment (`backend/.env`)

```bash
ENV=development
LLM_PROVIDER=anthropic                 # or openai
ANTHROPIC_API_KEY=...
ANTHROPIC_MODEL=claude-opus-5-5
OPENAI_API_KEY=...
OPENAI_MODEL=...                       # set the OpenAI model id you want
# OPENAI_REASONING=false               # for non-reasoning OpenAI models
# EVALUATOR_PROVIDER / EVALUATOR_MODEL, REPORT_PROVIDER / REPORT_MODEL   (optional per-agent overrides)

DATABASE_URL=postgresql+asyncpg://postgres:postgres@127.0.0.1:54322/postgres
AUTH_MODE=supabase
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=...                  # from `supabase status` (public)
# SUPABASE_JWT_SECRET=...              # only for legacy HS256 projects

SANDBOX_MODE=local                     # local (dev only) | remote | off
# SANDBOX_URL=http://localhost:8100
# SANDBOX_TOKEN=...
# CORS_ORIGINS=http://localhost:5173   # only if the frontend is on another origin

# Bring your own key: users can add their own Claude/OpenAI keys in Settings → AI providers
KEY_ENCRYPTION_SECRET=...              # long random string; required in production (encrypts stored keys)
# ALLOW_USER_KEYS=true                 # false = personal keys off, everyone uses the server's keys
# ALLOW_SERVER_KEYS=true               # false = every user must bring their own key
```

### Google and GitHub sign‑in
1. Create a Google OAuth client and a GitHub OAuth app. Use the callback URL `http://127.0.0.1:54321/auth/v1/callback` locally, or `https://<project>.supabase.co/auth/v1/callback` in the cloud.
2. **Local:** add `[auth.external.google]` and `[auth.external.github]` blocks to `supabase/config.toml` with `enabled = true` and `client_id`/`secret = "env(...)"`, and put the values in `supabase/.env` (git‑ignored). Then run `supabase stop && supabase start`.
3. **Cloud:** enable both providers in the Supabase dashboard under Authentication → Providers. Add your Railway frontend URL plus `/auth/callback` to the redirect URLs.

## Deploy to Railway (+ Supabase cloud)

1. **Supabase:** create a project.
   - Copy the **pooler** connection string (transaction mode) and change it to `postgresql+asyncpg://…`.
   - Copy the project URL and the anon/publishable key.
   - Set the Site URL and redirect URLs to the Railway frontend domain.
2. **Railway:** create one project with three services from this repo.

| Service | Root dir | Config | Public? | Key variables |
|---|---|---|---|---|
| `sandbox` | `/backend/sandbox_service` | `railway.toml` | **No** (private only) | `SANDBOX_TOKEN`, `PORT=8100` |
| `backend` | `/backend` | `railway.toml` | optional | `ENV=production`, `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` / `OPENAI_MODEL`, `SANDBOX_MODE=remote`, `SANDBOX_URL=http://sandbox.railway.internal:8100`, `SANDBOX_TOKEN` (same value), `PORT=8000` |
| `frontend` | `/frontend` | `railway.toml` | **Yes** | `BACKEND_URL=http://backend.railway.internal:8000`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `AUTH_MODE=supabase` |

The frontend's nginx proxies `/api` to the backend over Railway's private network, so everything is on one domain and no CORS setup is needed. Set `PORT=8100` on the sandbox service so the private URL above matches.

**Sandbox on Railway:** Railway doesn't support Docker's network‑off and capability‑drop settings. There, the sandbox relies on:
- per‑run resource limits (CPU, memory, processes, file size, timeouts);
- a non‑root user;
- a private‑only service;
- a shared token.

For stronger isolation, run the sandbox on a host where you control container flags (e.g. Fly Machines or a VM with Docker plus the Compose hardening above).

## Tests
```bash
cd backend && .venv/bin/python -m pytest tests sandbox_service/tests -q
cd frontend && npm test -- --run
```

## Bring your own key

Users choose their provider and add their own API key in **Settings → AI providers**. Each key is checked with a read-only API call, encrypted with AES‑256‑GCM (key derived from `KEY_ENCRYPTION_SECRET`, bound to the user and provider), never returned or logged (only a hint like `sk-ant-…a1b2` is shown), and used only for that user's interviews. Resolution order per session: the user's key → the server's key (if `ALLOW_SERVER_KEYS`) → a "add your API key" prompt.

## Security notes
- The browser never receives LLM or sandbox secrets. Only the Supabase anon key (public by design) is sent.
- All tables have RLS enabled with no policies, so only the backend can read them. Every query is scoped to the signed‑in user.
- `ENV=production` refuses `AUTH_MODE=none` and `SANDBOX_MODE=local`.
