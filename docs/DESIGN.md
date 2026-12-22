# Interview Practice Agent — Design Overview

**Status:** Draft for review · **Date:** 2026-12-08
**Detailed designs:** [Backend](BACKEND_DESIGN.md) · [Frontend](FRONTEND_DESIGN.md)

## 1. What we're building

An AI interviewer for **candidates practicing on their own**. It runs realistic **coding**, **system design** and **resume/JD** interviews. The interviewer is an agent: it asks one question at a time, probes the candidate's answers, gives graded hints, runs the candidate's code, and finishes with a detailed scorecard. It runs the same way **locally** and **in the cloud**.

## 2. Decisions log

| # | Decision | Choice |
|---|---|---|
| 1 | Audience | Candidate practice only (no recruiter side in v1) |
| 2 | Split | Separate **frontend** (React SPA) and **backend** (FastAPI) codebases, images and deployments |
| 3 | Backend stack | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy async |
| 4 | Frontend stack | React 19 + TypeScript + Vite + Tailwind v4 + **shadcn/ui** (Radix) + React Query + Monaco, **built from the ground up** |
| 4a | Components | **shadcn/ui first**; custom‑build only when shadcn has no equivalent, in shadcn's conventions |
| 5 | Reuse | Brand assets (icons, images, palette, Poppins) from `preptor-react-frontend`. **Code may be borrowed from the user's own repos only** (`preptor-react-frontend`, `fulloop-python`), adapted to the new stack; no code from other repos |
| 6 | Auth | **Supabase Auth** (email/password, magic link, Google, GitHub), local and cloud. **No Clerk** |
| 7 | Database | **Supabase Postgres**, local (Supabase CLI) and cloud; RLS enabled on all tables |
| 8 | LLM providers (v1) | **Claude and OpenAI** only, behind a pluggable provider interface (more later) |
| 9 | Agent loop | Our own provider‑neutral loop (no framework) |
| 10 | Agents | Resume Analyst, Metrics Designer, Planner, **Interviewer (tool loop)**, Evaluator, Grader |
| 11 | Code execution | Own **sandbox service** in v1 (isolated container, 6 languages) |
| 12 | Modes | Mock (realistic) and Practice (live coaching) |
| 13 | Reuse from `fulloop-python` | Rubric dimensions, significance‑weighted questions, JD custom metrics, resume scoring weights, question‑style rules, PII stripping |
| 14 | Reuse from `preptor` | Coding interview phases, question format (starter code with tests), feedback schema (hints, bugs, code quality, ideal solutions), question bank |
| 15 | Cloud topology | Option A by default: one domain, nginx serves the SPA and proxies `/api` to the backend |

## 3. System architecture

```mermaid
flowchart LR
    subgraph Browser
        SPA[React SPA<br/>marketing · setup · interview · report]
    end
    subgraph Edge["frontend container (nginx)"]
        NG[static files + /api proxy]
    end
    subgraph BE["backend container (FastAPI)"]
        API[/api/v1 REST + SSE/]
        AUTH[Supabase JWT verify]
        ORCH[Orchestrator]
        subgraph Agents
            RA[Resume Analyst]
            MD[Metrics Designer]
            PL[Planner]
            INT[Interviewer<br/>agent loop + tools]
            EV[Evaluator]
            GR[Grader]
        end
        REG[LLM provider registry]
    end
    SBX[sandbox container<br/>no network]
    SUPA[(Supabase<br/>Auth + Postgres)]
    CLAUDE[[Claude]]
    OAI[[OpenAI]]

    SPA -- sign in --> SUPA
    SPA -- JSON + SSE, Bearer JWT --> NG --> API
    API --> AUTH --> SUPA
    API --> ORCH --> Agents
    Agents --> REG --> CLAUDE & OAI
    INT -- run_code --> SBX
    ORCH --> SUPA
```

## 4. Interview flow

```mermaid
sequenceDiagram
    actor C as Candidate
    participant UI as SPA
    participant O as Orchestrator
    participant I as Interviewer agent
    participant E as Evaluator
    participant G as Grader
    C->>UI: set up (type, mode, level, resume/JD)
    UI->>O: create session, start
    O->>O: Resume Analyst ∥ Metrics Designer → Planner
    O->>I: opening turn
    loop each answer
        C->>UI: answer / code / hint / skip
        UI->>I: turn (SSE)
        par
            I->>I: tool loop (state, hints, observations, run code, next question)
        and
            O->>E: assess answer → coach note (practice)
        end
        I-->>UI: streamed reply
    end
    C->>UI: End
    UI->>G: grade
    G-->>UI: scorecard
```

## 5. Deployment

| Environment | Frontend | Backend | Sandbox | Supabase |
|---|---|---|---|---|
| **Local dev** | `npm run dev` (:5173) | `uvicorn` (:8000) | `SANDBOX_MODE=local` or container | `supabase start` (CLI: Auth :54321, DB :54322) |
| **Local Docker** | `docker compose up`: nginx (:8080) | backend container | sandbox container (no network) | `supabase start` |
| **Cloud (Railway)** | Railway service: nginx container (public domain) | Railway service: backend container | Railway service: sandbox container (private only) | Supabase hosted project |

**Railway topology:** one Railway project with three Dockerfile services: `frontend`, `backend` and `sandbox`. Only the frontend has a public domain. Its nginx proxies `/api` to `backend.railway.internal` over Railway's private network, and the backend calls `sandbox.railway.internal` with a shared token. The database and auth are Supabase (hosted), not Railway Postgres.

**Railway caveat for the sandbox:** Railway doesn't expose Docker's `network_mode: none`, `cap_drop` or `read_only` settings. On Railway, isolation comes from the runner's per‑run limits, a non‑root user, a private‑only service and the token. The full container hardening applies with Docker Compose or any host that allows those flags.

Secrets (Claude/OpenAI keys, DB URL, sandbox token) live only in the backend's environment (Railway variables). The frontend gets only the API URL and the Supabase URL + anon key.

## 6. Repository layout

```
fulloop-ai-agent/
├── backend/            # FastAPI app, agents, providers, sandbox client (see BACKEND_DESIGN.md)
│   └── sandbox_service/  # code execution service image
├── frontend/           # React SPA (see FRONTEND_DESIGN.md)
├── supabase/           # Supabase CLI project (config.toml, seed, auth providers)
├── docker-compose.yml  # frontend + backend + sandbox (Supabase runs via its CLI)
├── docs/               # DESIGN.md, BACKEND_DESIGN.md, FRONTEND_DESIGN.md
└── .github/workflows/  # CI: backend, frontend, sandbox, contract check, e2e
```

## 7. Milestones

| Milestone | Scope | Status (2026-12-08) |
|---|---|---|
| **M1 · Core (v1)** | Agents + Interviewer agent loop, Claude/OpenAI providers, Supabase auth + Postgres, sandbox service, all app screens, marketing site, `/self-host` docs page | ✅ Built; verified locally with the fake provider. Pending: a real Claude/OpenAI run (needs an API key), Supabase login test (needs Docker), Docker image builds |
| **M2 · Hardening (v1)** | CI (backend, sandbox, frontend, API‑contract check, Playwright E2E, Docker builds + hardened sandbox smoke test), Alembic migrations, OpenAPI → TypeScript contract, bulk "delete my data", app UI on shadcn blocks (sidebar‑07, dashboard‑01, login‑04), opt‑in live provider tests | ✅ Built locally (CI not yet run: no GitHub push) |
| **M3 · v1.1** | 6 interview‑style presets, coding bank 12 questions × 6 languages (Go starters not run locally), Resume & JD: STAR format + enforced follow‑ups (min 2). More providers deferred by decision | ✅ Built |
| **M4 · v2** | Voice mode (browser dictation + read‑aloud), system design whiteboard (OctoDraw from octonote‑ai, open icons only; sent as image + diagram source), drills on weak topics | ✅ Built (voice and whiteboard not yet tested with a real model) |
| **Saved résumés** | Save a résumé once and reuse it across interviews; rename/delete in Settings, included in "delete my data". Stores the extracted text only (`interview_resumes`, up to `MAX_SAVED_RESUMES` per user), so no Supabase Storage bucket is needed and it works the same self-hosted | ✅ Built |
| Later | B2B / recruiter side (not planned: candidate practice only), Playwright E2E in CI | ⏸ |

## 8. References

- **`CoderCouple/fulloop-python`:** the earlier recruiter‑side evaluation APIs (FastAPI + LangChain + gpt‑4o). The source of the rubrics, resume scoring, question generation and pre‑screen evaluation logic. See BACKEND_DESIGN §8.
- **`CoderCouple/preptor-react-frontend`:** the earlier Preptor/Fulloop web app. The source of the brand assets and of the coding interview phases, question format and feedback schema. See FRONTEND_DESIGN §3.
  - **Security issue found:** it compiled `VITE_OPENAI_KEY`, `VITE_JUDGE0_KEY` and `VITE_GET_STREAM_SECRET` into the browser bundle, and `vite.config.ts` injected all of `process.env`. **Rotate those keys if that app was ever deployed.**

## 9. Resolved defaults (2026-12-08)

1. Interviewer avatar: **Looper mascot** (the `*AIFace.png` photos of real people aren't used).
2. `OPENAI_MODEL`: **no default**; set it in the environment to the model you want.
3. OAuth: **Google and GitHub** through Supabase. Enabling them needs OAuth client credentials (see README).
4. Cloud host: **Railway** (frontend, backend, sandbox) + **Supabase** (Auth + Postgres).
