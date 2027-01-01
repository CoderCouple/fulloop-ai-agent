<div align="center">

<a href="https://www.fulloop.ai">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.png" />
    <img src="docs/assets/logo-light.png" alt="Fulloop" width="260" />
  </picture>
</a>

### Adaptive AI interviews.

Open‑source agentic AI interviewers for **coding**, **system design** and **resume & JD** rounds.<br/>
They ask one question at a time, follow up, run your code, coach you live and finish with a scorecard you can act on.

<br/>

[**Website**](https://www.fulloop.ai) · [**Docs**](docs/DESIGN.md) · [**Self‑host**](#quick-start) · [**Report a bug**](https://github.com/CoderCouple/fulloop-ai-agent/issues/new?template=bug_report.yml) · [**Request a feature**](https://github.com/CoderCouple/fulloop-ai-agent/issues/new?template=feature_request.yml)

<br/>

[![CI](https://github.com/CoderCouple/fulloop-ai-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/CoderCouple/fulloop-ai-agent/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-473bce.svg)](CONTRIBUTING.md)
[![GitHub stars](https://img.shields.io/github/stars/CoderCouple/fulloop-ai-agent?style=flat&logo=github)](https://github.com/CoderCouple/fulloop-ai-agent/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/CoderCouple/fulloop-ai-agent?style=flat&logo=github)](https://github.com/CoderCouple/fulloop-ai-agent/network/members)
[![GitHub issues](https://img.shields.io/github/issues/CoderCouple/fulloop-ai-agent?style=flat)](https://github.com/CoderCouple/fulloop-ai-agent/issues)
[![Last commit](https://img.shields.io/github/last-commit/CoderCouple/fulloop-ai-agent?style=flat)](https://github.com/CoderCouple/fulloop-ai-agent/commits/main)

[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](backend/pyproject.toml)
[![FastAPI](https://img.shields.io/badge/FastAPI-async-009688?logo=fastapi&logoColor=white)](backend/app/main.py)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](frontend/package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](frontend/tsconfig.json)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](frontend/src/styles/globals.css)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-components-000000?logo=shadcnui&logoColor=white)](frontend/components.json)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%2B_Postgres-3FCF8E?logo=supabase&logoColor=white)](supabase/config.toml)
[![Railway](https://img.shields.io/badge/Deploy-Railway-0B0D0E?logo=railway&logoColor=white)](#deployment)
[![Claude](https://img.shields.io/badge/LLM-Claude-D97757?logo=anthropic&logoColor=white)](backend/app/llm/anthropic_provider.py)
[![OpenAI](https://img.shields.io/badge/LLM-OpenAI-412991?logo=openai&logoColor=white)](backend/app/llm/openai_provider.py)
[![Ollama](https://img.shields.io/badge/LLM-Ollama_%28local%29-000000?logo=ollama&logoColor=white)](backend/app/llm/openai_provider.py)
[![ElevenLabs](https://img.shields.io/badge/Voice-ElevenLabs-000000?logo=elevenlabs&logoColor=white)](backend/app/speech.py)
[![Whisper + Kokoro](https://img.shields.io/badge/Voice-Whisper_%2B_Kokoro_%28local%29-555555)](backend/app/speech.py)
[![Docker](https://img.shields.io/badge/Docker-compose-2496ED?logo=docker&logoColor=white)](docker-compose.yml)

<br/>

<img src="docs/assets/screenshot-marketing.png" alt="Fulloop marketing page" width="32%" />
<img src="docs/assets/screenshot-interview-coding.png" alt="Coding interview: editor on the left, chat on the right, live coaching" width="32%" />
<img src="docs/assets/screenshot-report.png" alt="Interview scorecard" width="32%" />

</div>

---

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Bring your own key](#bring-your-own-key)
- [Deployment](#deployment)
- [API](#api)
- [Data model](#data-model)
- [Testing & CI](#testing--ci)
- [Security](#security)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

| Round | What you get |
|---|---|
| 🧑‍💻 **Coding** | Monaco editor (Python, JavaScript, TypeScript, Java, C++, Go) on the left, chat on the right. The interviewer moves through *questioning → solving → coding → debugging → evaluating*, reads your code and **runs it in an isolated sandbox**. 12 curated problems with starter code and tests in all six languages. |
| 🏗️ **System design** | An **OctoDraw** whiteboard: diagram‑as‑code editor with a live diagram, or a free‑form canvas. "Share diagram" sends the interviewer both an image and the exact diagram source. |
| 📄 **Resume & JD** | Questions planned from *your* resume and the job description, a **STAR answer builder**, and enforced **follow‑ups** (at least two per question) that probe ownership, metrics and depth. |

And across every round:

- **Mock or Practice mode.** Mock is realistic, with feedback only at the end. Practice adds a **live coaching panel** after every answer (score, covered points, gaps, a tip, S/T/A/R chips).
- **Scorecards.** Per‑skill scores with quoted evidence, per‑question feedback, your solution next to ideal ones, and a study plan. The overall score is a significance‑weighted average computed in code, not by the model.
- **Drills** on your weakest topics, generated from past reports.
- **Interview styles:** 6 presets (big‑tech coding loop, startup generalist, staff system design, new grad, data‑intensive backend, frontend‑heavy).
- **Company interview sets:** practise a format modelled on Google, Meta, Amazon, Microsoft, Apple, Netflix, Stripe, Uber, Airbnb or a fast‑growing startup: their publicly described rounds, values (for example Amazon's Leadership Principles) and suggested length. Not affiliated with or endorsed by those companies.
- **Voice:** dictate answers and have replies read aloud, using the browser's built‑in speech APIs, local Whisper + Kokoro (`SPEECH_MODE=local`) or ElevenLabs voices with per‑user daily caps (`SPEECH_MODE=elevenlabs`). Each Looper has its own voice. A **Voice** switch in Settings turns it off in that browser.
- **Saved résumés:** keep up to 5 résumés and pick one in setup instead of uploading again; manage them in Settings. Only the extracted text is stored.
- **Local models:** run interviews on your own machine with [Ollama](https://ollama.com) (Qwen3 by default); `./dev.sh` sets it up.
- **Bring your own key:** each user adds their own Claude or OpenAI key, encrypted at rest ([details](#bring-your-own-key)).
- **Admin cost dashboard** (`/app/admin`, for `ADMIN_EMAILS`): spend by day, model, agent and user.
- **Multi‑agent backend:** Resume Analyst, Metrics Designer, Planner, **Interviewer (tool‑calling agent loop)**, Evaluator (runs alongside) and Grader.

## Architecture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/architecture.dark.svg" />
  <img alt="System architecture" src="docs/diagrams/architecture.light.svg" />
</picture>

<details>
<summary><b>One interview, end to end</b> (sequence)</summary>
<br/>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/interview-flow.dark.svg" />
  <img alt="Interview sequence diagram" src="docs/diagrams/interview-flow.light.svg" />
</picture>
</details>

<details>
<summary><b>The Interviewer agent loop</b> (one turn, with guardrails)</summary>
<br/>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/agent-loop.dark.svg" />
  <img alt="Interviewer agent loop" src="docs/diagrams/agent-loop.light.svg" />
</picture>
</details>

Every diagram is written in **OctoDraw diagram‑as‑code** ([`docs/diagrams/*.octodraw`](docs/diagrams)) and rendered to SVG with `cd frontend && node scripts/render-diagrams.mjs`. Full design docs: [overview](docs/DESIGN.md) · [backend](docs/BACKEND_DESIGN.md) · [frontend](docs/FRONTEND_DESIGN.md).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript (strict), Vite, Tailwind CSS v4, **shadcn/ui** (Radix), TanStack Query/Table, Monaco, OctoDraw, Recharts |
| Backend | Python 3.12, FastAPI (REST + Server‑Sent Events), Pydantic v2, SQLAlchemy 2 (async) + Alembic |
| AI | Claude (`claude-opus-5-5` by default), OpenAI and local models through Ollama, behind a pluggable provider registry |
| Speech | Browser Web Speech API, or server‑side Whisper (faster‑whisper) + Kokoro, or ElevenLabs |
| Auth & data | Supabase Auth (JWT verified via JWKS) + Supabase Postgres, with row‑level security on every table |
| Code execution | Separate sandbox service: per‑run CPU, memory, process and file limits; no network in Docker Compose |
| Infra | Docker, Docker Compose, Railway (frontend, backend, sandbox), GitHub Actions |

## Repository layout

```text
fulloop-ai-agent/
├── backend/                FastAPI app
│   ├── app/
│   │   ├── agents/         resume analyst, metrics designer, planner, interviewer, evaluator, grader
│   │   ├── engine/         orchestrator, agent loop, interviewer tools
│   │   ├── llm/            provider registry: anthropic, openai, ollama, fake (tests)
│   │   ├── api/            routers: meta, sessions, provider-keys, resumes, speech, admin, SSE
│   │   └── …               auth, db, rubrics, question bank, presets, companies, speech, drills
│   ├── migrations/         Alembic
│   ├── sandbox_service/    code execution service (own image)
│   └── tests/
├── frontend/               React SPA (marketing site + app)
│   ├── src/features/       interview, report, setup, drills, history, settings, admin, marketing, auth, app-home
│   ├── src/components/ui/  shadcn/ui
│   └── vendor/             OctoDraw (vendored, open icon set only)
├── supabase/               Supabase CLI project (local Auth + Postgres)
├── docs/                   design docs, diagrams (OctoDraw), screenshots
├── dev.sh                  one-command local run (Ollama, Whisper + Kokoro, backend, frontend)
├── docker-compose.yml
└── .github/                CI, issue/PR templates, Dependabot
```

## Quick start

### One command, fully local

```bash
git clone https://github.com/CoderCouple/fulloop-ai-agent && cd fulloop-ai-agent
./dev.sh
```

Needs only Python 3.12+ and Node 22+. The script installs whatever is missing and opens the app:

- **AI model:** installs [Ollama](https://ollama.com), starts it, and pulls the largest Qwen3 model that fits your memory (`qwen3:4b` up to `qwen3:30b`).
- **Speech:** Whisper transcribes your spoken answers and Kokoro reads replies aloud, with a different voice for each Looper.
- **App:** backend and frontend on free ports, with SQLite and no sign-in.

No accounts or API keys are needed, and no audio or interview data leaves your machine. Options: `--no-ollama`, `--no-speech`, `--no-open`, `OLLAMA_MODEL=qwen3:14b ./dev.sh`. You can still add a Claude or OpenAI key in **Settings → AI providers**.

To try real sign-in (email, Google and GitHub) on your machine, run `./dev.sh --supabase`. It starts the local Supabase stack (Docker needed) and uses its Auth and Postgres. For Google and GitHub, create the OAuth apps with the callback `http://127.0.0.1:54321/auth/v1/callback` and put their IDs and secrets in `supabase/.env` (git-ignored) as `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`, `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`, `SUPABASE_AUTH_EXTERNAL_GITHUB_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GITHUB_SECRET`, then run `supabase stop && supabase start -x postgrest`.

### Full stack

> **Prerequisites:** Python 3.12+, Node 22+, Docker Desktop, the [Supabase CLI](https://supabase.com/docs/guides/cli), and a Claude or OpenAI API key (or add one later in the app's **Settings → AI providers**).

<details>
<summary><b>Local development</b> (Supabase CLI + backend + frontend)</summary>

```bash
# 1. Auth + Postgres
supabase start                      # prints the API URL and publishable/anon key

# 2. Backend → http://localhost:8000 (API docs at /api/docs)
cd backend
python3 -m venv .venv && .venv/bin/pip install -e ".[all,dev]"
# create backend/.env (see Configuration), then:
.venv/bin/uvicorn app.main:app --reload --port 8000

# 3. Frontend → http://localhost:5173 (proxies /api → :8000)
cd ../frontend && npm install && npm run dev
```
Tables are created by Alembic migrations on startup (`AUTO_MIGRATE=true`).
</details>

<details>
<summary><b>Docker Compose</b> (frontend + backend + hardened sandbox)</summary>

```bash
supabase start
docker compose up --build           # → http://localhost:8080
```
The sandbox runs on an internal‑only network with a read‑only filesystem, all capabilities dropped, and PID and memory limits.
</details>

<details>
<summary><b>Offline UI preview</b> (no keys, no Supabase)</summary>

```bash
cd backend && AUTH_MODE=none LLM_PROVIDER=fake ENABLE_FAKE_PROVIDER=1 \
  DATABASE_URL=sqlite+aiosqlite:///./data/dev.db .venv/bin/uvicorn app.main:app --port 8000
cd frontend && npm run dev
```
The `fake` provider returns realistic, scripted interviews and reports. Use it for UI work and tests only.
</details>

## Configuration

Backend settings come from environment variables (or `backend/.env`). The most important ones:

| Variable | Default | Purpose |
|---|---|---|
| `LLM_PROVIDER` | `anthropic` | Default provider for new sessions (`anthropic`, `openai`, `ollama`) |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | — / `claude-opus-5-5` | Server key (optional with BYOK) |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | — / — | Server key and model id (optional with BYOK) |
| `OLLAMA_BASE_URL` / `OLLAMA_MODEL` | — / `qwen3:8b` | Local models via Ollama; setting the URL enables it (`./dev.sh` does this) |
| `SPEECH_MODE` / `WHISPER_MODEL` | `browser` / `small.en` | `local` = Whisper + Kokoro on the server (`pip install -e ".[speech]"`); `elevenlabs` = ElevenLabs speech-to-text and voices (hosted) |
| `ELEVENLABS_API_KEY` / `ELEVENLABS_VOICES` | — / — | Key for `SPEECH_MODE=elevenlabs` (without it voice falls back to the browser); optional JSON map of Looper → voice id, e.g. `{"chip": "<voice id>"}` |
| `ELEVENLABS_TTS_MODEL` / `ELEVENLABS_STT_MODEL` | `eleven_flash_v2_5` / `scribe_v1` | ElevenLabs models |
| `SPEECH_DAILY_CHARS_PER_USER` / `SPEECH_DAILY_TRANSCRIBES_PER_USER` | `20000` / `200` | Per-user daily ElevenLabs caps (read-aloud characters, dictations); in memory per instance, reset at UTC midnight and on restart |
| `ALLOW_USER_KEYS` / `ALLOW_SERVER_KEYS` | `true` / `true` | See [Bring your own key](#bring-your-own-key) |
| `SERVER_KEY_FREE_SESSIONS` | unset (no limit) | Free interviews per user on the server's key before they must add their own (admins exempt) |
| `KEY_ENCRYPTION_SECRET` | — | Long random string that encrypts stored user keys (required in production) |
| `DATABASE_URL` | local Supabase | `postgresql+asyncpg://…` (use the Supabase pooler URL in the cloud) |
| `AUTH_MODE` | `supabase` | `none` is for tests and offline dev only (refused in production) |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | local CLI | Supabase project URL and publishable key |
| `ADMIN_EMAILS` | — | Comma‑separated emails that can open the cost dashboard at `/app/admin` (with `AUTH_MODE=none` the local user always can) |
| `SANDBOX_MODE` / `SANDBOX_URL` / `SANDBOX_TOKEN` | `local` / `http://localhost:8100` / — | `remote` in production (`local` is refused there); `off` disables Run |
| `MAX_STEPS_PER_TURN` / `MAX_TOOL_CALLS_PER_TURN` / `TURN_TIMEOUT_S` | `6` / `10` / `180` | Agent loop guardrails |
| `MIN_FOLLOW_UPS_RESUME_JD` | `2` | Follow‑ups required per resume/JD question |
| `MAX_SAVED_RESUMES` | `5` | Résumés each user can save for reuse (extracted text only; the file isn't kept) |

<details>
<summary>All settings</summary>

| Variable | Default | Purpose |
|---|---|---|
| `ENV` | `development` | `production` enables the strict checks (no `AUTH_MODE=none`, no `SANDBOX_MODE=local`, `KEY_ENCRYPTION_SECRET` required with user keys) |
| `OPENAI_BASE_URL` / `OPENAI_REASONING` | — / `true` | Alternative OpenAI endpoint; turn off `reasoning_effort` for non‑reasoning models |
| `EVALUATOR_PROVIDER` / `EVALUATOR_MODEL`, `REPORT_PROVIDER` / `REPORT_MODEL` | session's | Per‑agent overrides for the Evaluator and Grader |
| `LLM_EXTRA_PROVIDERS` | — | `module.path:ClassName,…` extra provider adapters to register |
| `SPEECH_MODELS_DIR` / `MAX_AUDIO_MB` | `./data/models` / `10` | Where local Whisper and Kokoro models live; largest recording accepted |
| `AUTO_MIGRATE` | `true` | Run Alembic migrations on startup |
| `SUPABASE_JWT_SECRET` / `SUPABASE_JWT_AUDIENCE` | — / `authenticated` | Legacy HS256 projects only; expected `aud` |
| `CORS_ORIGINS` | — | Only when the frontend is on another origin |
| `SANDBOX_TIMEOUT_S` | `10` | Sandbox request timeout |
| `MAX_UPLOAD_MB` / `MAX_RESUME_CHARS` / `MAX_JD_CHARS` | `5` / `20000` / `20000` | Upload and text limits |
| `RATE_LIMIT_PER_MINUTE` | `30` | Per user, on expensive endpoints |
| `MODEL_PRICES_JSON` | — | `{"model-id": [input, output, cached_input]}` $/1M tokens, for cost estimates |

See [`backend/app/config.py`](backend/app/config.py). The frontend container writes `API_BASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `AUTH_MODE` and `CONTACT_EMAIL` into `config.js` when it starts, and proxies `/api` to `BACKEND_URL` (see [`frontend/README.md`](frontend/README.md#runtime-configuration)).
</details>

## Bring your own key

Users choose a provider and add their own API key in **Settings → AI providers**:
- Each key is checked with a read‑only API call before it's saved.
- It's encrypted with **AES‑256‑GCM**. The key is derived from `KEY_ENCRYPTION_SECRET` and bound to the user and provider.
- It's never returned or logged. Only a hint like `sk-ant-…a1b2` is shown.
- It's used only for that user's interviews.

For each session, the key is resolved in this order:
1. the user's own key;
2. the server's key (if `ALLOW_SERVER_KEYS=true` and the user has free interviews left under `SERVER_KEY_FREE_SESSIONS`);
3. otherwise, an "add your API key" prompt.

Set `ALLOW_SERVER_KEYS=false` on a hosted deployment so you only pay for hosting, or keep it on with `SERVER_KEY_FREE_SESSIONS=1` to give each new user one free interview on your key. The count is per user and isn't refunded when an interview is deleted; an interview started on a user's own key never falls back to yours.

## Deployment

Production runs as **three Railway services** plus a **Supabase** project:

| Service | Root | Public | Notes |
|---|---|---|---|
| `frontend` | `frontend/` | ✅ custom domain | nginx serves the SPA and proxies `/api` to the backend over Railway's private network |
| `backend` | `backend/` | — | FastAPI; runs migrations on boot; talks to Supabase and the sandbox |
| `sandbox` | `backend/sandbox_service/` | ❌ private | Reached only by the backend with a shared token (`PORT=8100`) |

The backend and sandbox images listen on `::` (IPv6), which is what Railway's private network uses. Anywhere that connects over IPv4, such as Docker Compose or `docker run -p`, set `HOST=0.0.0.0`; `docker-compose.yml` already does.

```bash
railway up frontend --path-as-root --service frontend
railway up backend --path-as-root --service backend
railway up backend/sandbox_service --path-as-root --service sandbox
```

On Railway the sandbox relies on per‑run limits, a non‑root user, private networking and a token, because Railway doesn't expose Docker's network‑off and capability‑drop settings. See the in‑app **/self-host** guide for Google/GitHub OAuth, domains and every variable, and [docs/DESIGN.md](docs/DESIGN.md#5-deployment) for the topology.

## API

All endpoints live under `/api/v1`: JSON in camelCase, plus Server‑Sent Events for live turns and grading. Interactive docs are at `/api/docs`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/api.dark.svg" />
  <img alt="API structure" src="docs/diagrams/api.light.svg" width="720" />
</picture>

<details>
<summary>Endpoints</summary>

| Area | Endpoints |
|---|---|
| Meta | `GET /health` · `/config` · `/stats` · `/auth/me` (incl. `isAdmin`) · `/providers` (Ollama models listed with source `local`) · `/questions` · `/presets` · `/companies` · `/drills` · `POST /ingest/resume` |
| Sessions | `POST /sessions` · `GET /sessions` · `DELETE /sessions` · `GET`/`DELETE /sessions/{id}` · `POST …/turn` (SSE) · `PUT …/code` · `POST …/run` · `POST …/end` (SSE) · `GET …/export.md` · `GET …/attachments/{messageId}/{index}` |
| Provider keys | `GET /provider-keys` · `PUT`/`DELETE /provider-keys/{provider}` · `POST /provider-keys/{provider}/test` |
| Saved résumés | `GET`/`POST`/`DELETE /resumes` · `GET`/`PATCH`/`DELETE /resumes/{id}` (409 `resume_limit` past `MAX_SAVED_RESUMES`) |
| Speech | `POST /speech/transcribe` (audio → text) · `POST /speech/synthesize` (text → audio); only with `SPEECH_MODE=local` or `elevenlabs`; 429 `speech_quota` past the daily cap |
| Admin | `GET /admin/costs?days=30` (admins only, 403 otherwise) |
</details>

<details>
<summary>Streaming events</summary>

`POST /sessions/{id}/turn` and `POST /sessions/{id}/end` stream `text/event-stream` with these events:
- `status`: preparation and grading phases
- `delta`: interviewer text
- `tool`: activity such as "Question 2 of 4"
- `progress`
- `question`: loads starter code
- `coach`: practice mode
- `done`
- `error`

A `: ping` heartbeat is sent every 15 s. If the client disconnects, the turn still completes and is saved.
</details>

## Data model

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/diagrams/db-schema.dark.svg" />
  <img alt="Database schema" src="docs/diagrams/db-schema.light.svg" width="720" />
</picture>

`interview_resumes` holds saved résumés (extracted text, name, character count and a hash so the same text is saved once per user), and `interview_sessions.preset_id` / `company_id` record the interview style and company set.

Every table has **row‑level security enabled with no policies**, so Supabase's public REST API can't read them. Only the backend can, and every query is scoped to the signed‑in user. Agent history is **append‑only**: it's replayed verbatim to the model, which keeps prompt caching effective.

## Testing & CI

```bash
cd backend  && .venv/bin/python -m pytest tests sandbox_service/tests -q   # API, agents, providers, sandbox, question bank
cd frontend && npx tsc --noEmit && npx vitest run && npm run build          # types, components, SSE parser, flows
cd frontend && npm run check:api                                             # OpenAPI ↔ TypeScript drift check
cd backend  && LIVE_PROVIDER_TESTS=1 ANTHROPIC_API_KEY=… .venv/bin/python -m pytest tests/test_live_providers.py  # real API (opt-in)
```

GitHub Actions ([`ci.yml`](.github/workflows/ci.yml)) runs these jobs:
- backend and sandbox tests, with all six language toolchains;
- frontend type-check, tests and build;
- the **API contract** check;
- **Playwright end‑to‑end** tests against the fake interviewer;
- Docker image builds, plus a hardened sandbox smoke test in every language.

## Security

- No LLM or sandbox secrets ever reach the browser. Only the Supabase publishable key does.
- User API keys are encrypted at rest and never returned ([BYOK](#bring-your-own-key)).
- Supabase JWTs are verified on every request (signature via JWKS, plus `aud`, `iss` and `exp`).
- Resume and JD text is treated as untrusted data in prompts. Model output is rendered as Markdown without raw HTML.
- Production refuses `AUTH_MODE=none` and `SANDBOX_MODE=local`.

Found a vulnerability? Please report it privately; see [SECURITY.md](SECURITY.md).

## Roadmap

| Milestone | Status |
|---|---|
| Core: agents, agent loop, Claude/OpenAI, Supabase, sandbox, app and marketing site | ✅ |
| Hardening: CI, migrations, API contract, shadcn app UI, live provider tests | ✅ |
| v1.1: interview presets, 12‑question bank × 6 languages, STAR and follow‑ups | ✅ |
| v2: voice mode, OctoDraw whiteboard, drills on weak topics, bring your own key | ✅ |
| Local models (Ollama) and one‑command local run (`./dev.sh`) with Whisper + Kokoro speech | ✅ |
| Hosted voice: ElevenLabs speech with per‑user daily caps; Voice on/off switch | ✅ |
| Saved résumés: save once, reuse across interviews, manage in Settings | ✅ |
| Admin cost dashboard | ✅ |
| Company interview sets (10 publicly described formats) | ✅ |
| Next: more providers (Gemini, OpenAI‑compatible) | 🗓️ |

Details: [docs/DESIGN.md → Milestones](docs/DESIGN.md).

## Contributing

**Contributions are welcome!** Bug reports, new coding questions, interview presets, provider adapters, UI polish and docs all help.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
2. Pick an issue, or open one with the [bug](https://github.com/CoderCouple/fulloop-ai-agent/issues/new?template=bug_report.yml) or [feature](https://github.com/CoderCouple/fulloop-ai-agent/issues/new?template=feature_request.yml) template. Ask questions in [Discussions](https://github.com/CoderCouple/fulloop-ai-agent/discussions).
3. Fork, branch, add tests, and open a pull request. CI has to pass.

⭐ If Fulloop helps you prepare, a star helps others find it.

## License

The **code** in this repository is licensed under the [Apache License 2.0](LICENSE); see [NOTICE](NOTICE) for attributions.

The **Fulloop name and logos, the Looper and persona images, the demo videos and the testimonials** are brand assets. They are **not** covered by the code license; see [NOTICE](NOTICE). Please replace them with your own if you deploy a fork publicly.
