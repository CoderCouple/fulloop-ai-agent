# Contributing to Fulloop Interview

Thanks for helping! Bug fixes, new coding questions, interview presets, provider adapters, UI polish and docs are all welcome.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately; see [SECURITY.md](SECURITY.md).

## Development setup

```bash
# Backend (Python 3.12+)
cd backend
python3 -m venv .venv && .venv/bin/pip install -e ".[all,dev]"

# Frontend (Node 22+)
cd frontend && npm install
```

The fastest loop needs no API keys or Supabase. It uses the scripted `fake` provider and SQLite:

```bash
cd backend && AUTH_MODE=none LLM_PROVIDER=fake ENABLE_FAKE_PROVIDER=1 \
  DATABASE_URL=sqlite+aiosqlite:///./data/dev.db .venv/bin/uvicorn app.main:app --reload --port 8000
cd frontend && npm run dev     # http://localhost:5173
```

For the full stack (Supabase Auth + Postgres, a real model, the sandbox), follow the [Quick start](README.md#quick-start).

## Before you open a pull request

```bash
cd backend  && .venv/bin/python -m pytest tests sandbox_service/tests -q
cd frontend && npx tsc --noEmit && npx vitest run && npm run build
```

If you changed an API model or route:

```bash
cd backend  && .venv/bin/python scripts/export_openapi.py   # regenerate frontend/src/api/openapi.json
cd frontend && npm run gen:api && npm run check:api
```

If you changed a schema, add an Alembic migration (`backend/migrations/README.md`). If you changed a diagram, edit `docs/diagrams/*.octodraw` and run `cd frontend && node scripts/render-diagrams.mjs`.

## Conventions

- **Branches:** `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>` off `main`.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/), e.g. `feat(interview): add follow-up timeline`, `fix(sandbox): raise Go compile file limit`.
- **Pull requests:** small and focused. Describe *why*, link the issue, add screenshots for UI changes, and keep CI green.
- **Backend:** typed Python, Pydantic models for API contracts (camelCase on the wire), async I/O, no secrets in logs.
- **Frontend:** shadcn/ui components first, then custom ones in `src/components/app`. Use the theme tokens; don't hard-code colors.
- **Agents:** the conversation history is append-only. Don't edit or reorder past messages. Scoring math belongs in code (`rubrics.py`), not in prompts.
- **Tests:** every bug fix gets a regression test. New coding questions need starter code that compiles in all six languages (`backend/tests/test_question_bank.py` checks this).

## Adding things

| You want to add | Start here |
|---|---|
| A coding question | `backend/app/question_bank_more.py` (starter code + tests per language, hint ladder, complexities) |
| An interview style preset | `backend/app/presets.py` |
| A company interview set | `backend/app/companies.py` (publicly described format only, keep the disclaimer) |
| An LLM provider | `backend/app/llm/`: implement `stream_step` + `structured` and register with `@register_provider` |
| A rubric dimension | `backend/app/rubrics.py` |
| A UI component | `npx shadcn@latest add <component>` first; custom ones go in `frontend/src/components/app/` |

## License

By contributing, you agree that your contributions are licensed under the [Apache License 2.0](LICENSE). Brand assets (the Fulloop name, logos, Looper and persona images, demo videos, testimonials) aren't covered; see [NOTICE](NOTICE).
