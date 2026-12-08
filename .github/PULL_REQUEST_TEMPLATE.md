## What & why

<!-- What does this change, and why? Link the issue: "Closes #123". -->

## How was it tested?

- [ ] `cd backend && .venv/bin/python -m pytest tests sandbox_service/tests -q`
- [ ] `cd frontend && npx tsc --noEmit && npx vitest run && npm run build`
- [ ] API changed → `scripts/export_openapi.py` + `npm run gen:api` / `npm run check:api`
- [ ] Schema changed → Alembic migration added
- [ ] Manually checked in the browser (screenshots below for UI changes)

## Screenshots

<!-- Before / after for UI changes (light and dark if relevant). -->

## Checklist

- [ ] Small, focused change with a Conventional Commit title (`feat:`, `fix:`, `docs:` …)
- [ ] No secrets, API keys or personal data in code, logs, fixtures or screenshots
- [ ] Docs updated (README / docs/*.md / diagrams) if behaviour changed
