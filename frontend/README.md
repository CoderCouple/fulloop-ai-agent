# Frontend — Fulloop Interview

React 19 + TypeScript + Vite 6 + Tailwind v4 + **shadcn/ui** single-page app for AI interview practice.
Spec: [`docs/FRONTEND_DESIGN.md`](../docs/FRONTEND_DESIGN.md). Design system rules: [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md).

## Run locally

```bash
npm install
npm run dev            # http://localhost:5173 — proxies /api → http://localhost:8000 (override with API_PROXY_TARGET)
```

Auth uses **Supabase** (local: `supabase start` → `http://127.0.0.1:54321`). The SPA reads
`supabaseUrl`/`supabaseAnonKey` from `public/config.js`, and fills any empty values from the backend's
public `GET /api/v1/config`, so usually only the backend needs Supabase settings. If the backend runs
with `AUTH_MODE=none`, the login screen is skipped.

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with the `/api` proxy |
| `npm run build` | `tsc --noEmit` + production build to `dist/` |
| `npm test` | Vitest (unit + component, MSW for the API) — `npm test -- --run` for CI |
| `npm run typecheck` | TypeScript only |
| `npm run e2e` | Playwright against a running stack (`E2E_BASE_URL`, default `http://localhost:8080`; see `playwright.config.ts`) |
| `npm run gen:api` / `npm run check:api` | Generate `src/api/schema.gen.ts` from `src/api/openapi.json` / fail if it's stale |

## Runtime configuration

Nothing environment-specific is compiled into the bundle. `/config.js` is written when the container starts:

| Env var (container) | Purpose |
|---|---|
| `PORT` | nginx listen port (Railway injects it; default 8080) |
| `BACKEND_URL` | where nginx proxies `/api/*` (e.g. `http://backend.railway.internal:8000`, Compose: `http://backend:8000`) |
| `API_BASE_URL` | leave empty for same-origin `/api` (recommended); set only when the API is on another domain (needs backend CORS) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Supabase Auth (the anon key is public by design). **Set `SUPABASE_URL` on the container**: it is also added to the CSP `connect-src`. Without it, the browser blocks supabase-js calls even if the backend serves the URL through `/config` |
| `AUTH_MODE` | `supabase` (default) or `none` (tests/offline dev only); the backend's value wins |
| `CONTACT_EMAIL` | optional, shown in the footer and legal pages |

## Docker / Railway

```bash
docker build -t interview-frontend .
docker run -p 8080:8080 -e BACKEND_URL=http://host.docker.internal:8000 interview-frontend
```

- `Dockerfile`: `node:22-alpine` build → `nginx:1.27-alpine`.
- `nginx.conf` (rendered by `docker-entrypoint.sh`): SPA fallback, immutable caching for `/assets`, no-cache for `index.html`/`config.js`, security headers + CSP (`script-src 'self'`; Monaco is bundled locally), `/healthz`.
- `/api/` proxy has buffering off and 3600s timeouts for SSE, and resolves `BACKEND_URL` at request time (works with Railway private DNS).
- **Railway:** `railway.toml` (Dockerfile builder, healthcheck `/`). Set `BACKEND_URL` to the backend's private URL.

## Structure

```
src/
├── app/                  # App providers, router (lazy routes), layouts, route error
├── api/                  # types.ts (contract, mirrors backend/app/schemas.py), queries.ts (React Query)
├── components/ui/        # shadcn/ui (CLI-managed)
├── components/*.tsx      # shadcn blocks adapted to the app: app-sidebar, nav-*, site-header (sidebar-07 / dashboard-01),
│                         #   section-cards, chart-area-interactive, data-table (TanStack Table v9)
├── components/app/       # custom components (no shadcn equivalent)
├── features/             # marketing, auth, app-home, dashboard, drills, setup, interview (+ whiteboard), report, history, settings, admin, shared, design-system
├── lib/                  # config, api client, SSE reader, supabase (lazy), monaco (local bundle), format, prefs
└── styles/globals.css    # Tailwind v4 + Fulloop theme on shadcn variables
```

## Notes

- **Bundle:** the entry chunk is about 185 KB gzip. Monaco (`code-editor`), charts and supabase-js are lazy-loaded.
- **Brand assets:** borrowed from the earlier Preptor/Fulloop app (`public/assets`). The interviewer avatar is a Looper mascot.
- **App shell:** built on official shadcn blocks: `dashboard-01` (inset sidebar, site header, section cards, interactive area chart, data table), `sidebar-07` (collapsible group, rail) and `login-04`. Icons are lucide (the blocks' tabler icons were swapped).
- **API types:** `npm run gen:api` generates `src/api/schema.gen.ts` from `src/api/openapi.json` (written by the backend); `npm run check:api` fails if the generated file is stale. `src/api/types.ts` is the hand-written contract the app imports today.

## OctoDraw (system design whiteboard)

The whiteboard is **OctoDraw**, vendored from the user's own private `octonote-ai` repository (`packages/octodraw`) as `vendor/octodraw-0.0.1.tgz` and installed as `@octonote/octodraw` (Apache License 2.0; see [`NOTICE`](../NOTICE)).

- The vendored build **removes Eraser's icon artwork** (`icons/eraser`, no redistribution licence) and the **official AWS/Azure/GCP/OCI icon packs** (their own usage terms): both catalogs are empty stubs. Only open-source icons ship (Lucide, ISC; Simple Icons, CC0), and the app always passes `iconSet="open"`.
- The AI assistant (`DiagramChat`) and collaboration (`octodraw/collab`) are not used: the interviewer is the AI.
- It's loaded as a lazy chunk only on system design interviews. Fonts (Inter, JetBrains Mono) are self-hosted via `@fontsource-variable/*`; no CDN.
- "Share diagram" sends the board as a PNG attachment plus its diagram source in a fenced `octodraw` block; the transcript renders those blocks as diagrams.
- To rebuild the tarball: copy `packages/octodraw`, delete `icons/eraser` and `icons/vendor`, replace `src/icons/generated-eraser.ts` and `src/icons/generated-vendor.ts` with empty catalogs, then `vite build && tsc -p tsconfig.build.json && npm pack`.

## Voice

`useVoice` (`src/features/interview/useVoice.ts`) follows the backend's `speechMode` from `/config`:

- `browser`: dictation (mic button) uses the Web Speech API and "Read replies aloud" uses `speechSynthesis`; no keys. Dictation works in Chromium-based browsers and Safari; elsewhere the button explains it's unsupported.
- `local` / `elevenlabs`: audio is recorded with `MediaRecorder`, stops after a pause, and is sent to `POST /api/v1/speech/transcribe`; replies play from `POST /api/v1/speech/synthesize` in the Looper's own voice. Past the daily ElevenLabs allowance (429 `speech_quota`) it falls back to the browser's speech for the rest of the page.

**Settings → Voice** turns voice off in this browser (`localStorage` key `voice-enabled`, default on): the mic and read-aloud toggles are hidden and any speech in progress stops.
