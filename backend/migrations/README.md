# Database migrations (Alembic)

The database URL comes from the app settings (`DATABASE_URL` in the environment or `backend/.env`).

```bash
cd backend
.venv/bin/alembic upgrade head                       # apply all migrations
.venv/bin/alembic revision --autogenerate -m "what"  # new revision after changing app/db.py models
.venv/bin/alembic check                              # fail if models and migrations differ
.venv/bin/alembic downgrade -1                       # roll back one revision
```

- On startup the backend runs `upgrade head` automatically when `AUTO_MIGRATE=true` (the default).
  Set `AUTO_MIGRATE=false` in production if you prefer to run migrations as a deploy step.
- Databases created before migrations existed (tables present, no `alembic_version`) are stamped at
  `0001` first, so only newer revisions run.
- `0001` enables row-level security on every table when the database is Postgres (Supabase), so the
  tables can't be read through Supabase's public REST API.

| Revision | Change |
|---|---|
| 0001 | Initial schema (sessions, messages, observations, answer evaluations, code snapshots, agent steps) + RLS |
| 0002 | `interview_sessions.preset_id` |
| 0003 | `interview_provider_keys` (bring your own key) + RLS |
| 0004 | `interview_resumes` (saved résumés; unique per user + text hash) + RLS |
| 0005 | `interview_sessions.company_id` (company interview sets) |
