# Frontend Design — Interview Practice Agent

**Status:** Draft for review · **Date:** 2026-12-08 (updated 2026-12-22) · **Overview:** [DESIGN.md](DESIGN.md) · **Backend:** [BACKEND_DESIGN.md](BACKEND_DESIGN.md)

## 1. Principles

- **New app, reuse where it helps.** The app, its structure and the design system are new. We borrow brand assets (icons, images, color palette, fonts) from `preptor-react-frontend`, and **code from the user's own repos only** (`preptor-react-frontend`, `fulloop-python`) wherever it saves work. Examples: interview flow logic, the question bank, feedback/report layouts, timer and speech helpers, prompt text.
- **Rules for borrowed code:** it's adapted to the new stack and conventions (shadcn/ui components, TypeScript strict, React Query, the new API). Browser‑side third‑party calls and keys, Clerk, Firebase, Stream and Redux are removed. No code is copied from repositories other than the user's own.
- **No secrets in the browser.** The SPA talks only to our backend (`/api/v1`) and to Supabase Auth with the public anon key. There are no OpenAI, Judge0 or Stream calls from the browser, no Clerk, no Firebase, and no `process.env` injection into the bundle.
- **One build, any environment.** Runtime config comes from `/config.js`, written at deploy time.
- **shadcn/ui first.** Every UI element uses a **shadcn/ui** component when one exists. A component is custom‑built only when shadcn has no equivalent, and it's built in the same style (Radix primitive where applicable + Tailwind + `cva` variants), so it looks and behaves like the rest.
- **One design system.** Screens use only shadcn/custom components and semantic tokens. Dark mode and theming come from tokens, not one‑off classes.
- **Fast and accessible.** Route‑level code splitting, Monaco loaded on demand, WCAG 2.1 AA, keyboard‑first interview flow, and layouts that work from 375px.

## 2. Technology

The stack follows **shadcn/ui's current defaults** (React 19 + Tailwind v4), so components can be added with the shadcn CLI without adaptation. The scaffold's React 18 / Tailwind 3 versions are upgraded accordingly.

| Concern | Choice |
|---|---|
| Build | Vite 6 |
| UI | React 19 + TypeScript (strict) |
| Components | **shadcn/ui** (copied into `src/components/ui` via `npx shadcn add`), built on **Radix UI** primitives |
| Styling | Tailwind CSS v4 (CSS‑first `@theme`, tokens as CSS variables) + `tw-animate-css`; `class-variance-authority`, `clsx`, `tailwind-merge` (`cn()` helper) |
| Icons | **lucide-react** (shadcn's icon set) for UI glyphs; borrowed PNG/SVG illustrations for brand imagery |
| Forms | react-hook-form + zod (shadcn `Form` pattern) |
| Toasts | **sonner** (shadcn `Sonner`) |
| Charts | shadcn **Chart** (recharts underneath) |
| Routing | react-router 7 (library mode) |
| Server state | @tanstack/react-query 5 |
| Auth | @supabase/supabase-js 2 |
| Code editor | @monaco-editor/react + monaco-editor (bundled locally) |
| Markdown | react-markdown + rehype-highlight |
| Tables | @tanstack/react-table (shadcn `data-table`) |
| Whiteboard | `@octonote/octodraw` (vendored, see `frontend/README.md`) |
| Font | @fontsource/poppins (self‑hosted); @fontsource-variable/inter and jetbrains-mono for the whiteboard |
| Tests | vitest + Testing Library + jsdom; Playwright for E2E |

Exact versions are pinned in `package.json` at install time. Only releases at least two weeks old are used; no `^` ranges.

## 3. Borrowed brand assets (from `preptor-react-frontend`)

| Kind | What | Used for |
|---|---|---|
| Logos | `fulloop_final_logo.png`, `logo.svg`, `final_footer_logo.png`, `fulloop_favicon.svg` | top bar, footer, favicon |
| Illustrated icons | `Icons/LaptopIcon.png` (coding), `Icons/SystemDesignIcon.png`, `Icons/DocIcon.png` (resume/JD), `Icons/ConversationIcon.png` | interview‑type cards (marketing + setup) |
| Interview-type icons | `TypeIcon` in `components/app/brand.tsx` (lucide icons in a brand circle; no mascots) | interviewer avatars, carousel, empty states, loading |
| Screenshots | `LandingPage/CodingInterviewScreenshot, TechScreeningScreenshot, CandidateEvaluationScreenshot`, `Dashboard.png` | marketing showcase (replace with new screenshots once the new UI exists) |
| Feedback icons | `feedback/parameter_cards/{bugs,complexity,difficulty,efficiency,tier,time}.svg`, `feedback/tab_icons/*` | report metric cards and tabs |
| Avatars | `canidatePfp.jpg`, `feedback/profile/*` | default user avatar |
| Palette | `src/Shared/colors.ts` (Fulloop purple + neutrals) | tokens (§4.1) |
| Typography | Poppins (primary), Inter fallback; `fontSizes.tsx` scale | type scale (§4.2) |

**Not borrowed:** the `*AIFace.png` photos. They show real people, so the interviewer avatar is a Looper mascot unless you confirm the photos may be used.

## 4. Design system (shadcn/ui + Fulloop theme)

### 4.1 Color tokens

Raw palette (from `colors.ts`). The brand is the **Fulloop purple** used by the redesigned Fulloop landing page, the logo and the favicon (`#473bce`). The red scale in that file belonged to the older Prepto page and isn't used.

| Scale | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
|---|---|---|---|---|---|---|---|---|---|---|
| brand (Fulloop purple) | #f3f1fd | #e0dbfb | #beb7f6 | #9d92f2 | #7c6eee | #5b4aeb | **#473bce** | #4137bc | #322892 | #271e7a |
| black (neutral) | #f6f6f6 | #e7e7e7 | #d1d1d1 | #b0b0b0 | #888888 | #6d6d6d | #5d5d5d | #4f4f4f | #454545 | #3d3d3d |
| secondary | #EDECFB | #f9f9f9 | #dddddd | #c8c8c8 | #b3b3b3 | #9f9f9f | #8a8a8a | #757575 | #606060 | #4b4b4b |

Plus `box-stock #EAEAEA` (app background / borders) and `box-font-color #3B3B3B` (body text).

**Look: black and white, purple only where it matters** (Octonote‑style). Main buttons are black; the Fulloop purple `brand` token is used deliberately for the logo, highlighted words, active/selected states, focus rings, scores and progress.

**Semantic tokens** use **shadcn's variable names**, so every shadcn component picks up the Fulloop theme with no per‑component changes. They're defined in `src/styles/globals.css` (`:root` and `.dark`) and exposed to Tailwind v4 through `@theme inline`.

| shadcn variable | Light | Dark |
|---|---|---|
| `--background` / `--card` / `--popover` | #ffffff | #0a0a0a / #111111 |
| `--foreground` | #0a0a0a | #fafafa |
| `--primary` (main buttons) | #0a0a0a (black) | #fafafa |
| `--primary-foreground` | #ffffff | #0a0a0a |
| `--secondary` / `--muted` / `--accent` | #f5f5f5 | #1c1c1c |
| `--muted-foreground` | #737373 | #a3a3a3 |
| `--border` / `--input` | #e9e9e9 / #e5e5e5 | #262626 / #2a2a2a |
| `--ring` (focus) | #473bce (purple) | #7c6eee |
| `--destructive` | #c20b22 (errors only) | #ef4444 |
| **`--brand`** (accent) | **#473bce** | #8b7ff0 |
| `--brand-soft` | #f3f1fd | #1d1940 |
| `--chart-1…5` | #473bce · #9d92f2 · #1f9d55 · #c77700 · #6d6d6d | dark‑tuned |

The app adds a few tokens shadcn doesn't define: `--success`, `--warning`, `--info`, and `--score-1…5` (red → amber → green ramp for score pills/bars). The full brand scale (`brand-50…900`, `neutral-50…950`) is available as Tailwind colors for marketing visuals.

Contrast: `--foreground` on `--background` and `--card`, and `--primary-foreground` on `--primary`, meet WCAG AA (≥4.5:1). Dark mode is toggled by the `class` strategy on `<html>`, defaults to the system setting, and the choice is remembered in localStorage.

### 4.2 Typography

Poppins 400/500/600/700, Inter/system fallback. Scale (based on preptor's `fontSizes`, now fixed tokens):

| Token | Size / line‑height (mobile → desktop) | Weight | Use |
|---|---|---|---|
| `display` | 36/44 → 60/68 | 600 | marketing hero |
| `h1` | 28/36 → 40/48 | 600 | page titles |
| `h2` | 22/30 → 30/38 | 600 | section titles |
| `h3` | 18/26 → 22/30 | 600 | card titles |
| `body-lg` | 16/26 → 18/28 | 400 | marketing copy |
| `body` | 15/24 | 400 | default |
| `body-sm` | 13/20 | 400 | meta, captions |
| `mono` | 13/20 (JetBrains Mono → monospace) | 400 | code, editor |

### 4.3 Spacing, radius, elevation, motion

- **Spacing:** Tailwind's 4px scale. Page gutters 16px (mobile) / 24px (tablet) / 32px (desktop). Max content width 1200px; the interview screen is full‑bleed.
- **Radius:** `sm` 6px (inputs), `md` 10px (buttons, pills), `lg` 16px (cards), `xl` 24px (marketing panels), `full` (avatars, chips).
- **Elevation:** `shadow-1` (cards), `shadow-2` (popovers), `shadow-3` (modals). Flatter in dark mode, with borders instead.
- **Motion:** 150ms ease‑out for hovers, 200–250ms for panels and modals. `blinkingBg` (borrowed) for the recording/attention state. Everything respects `prefers-reduced-motion`.

### 4.4 Components: shadcn first, custom only when missing

**From shadcn/ui** (added with `npx shadcn add …`, themed by the tokens above):

| Need | shadcn component |
|---|---|
| Buttons, icon buttons | `button` (variants `default · secondary · outline · ghost · link · destructive`, sizes `sm · default · lg · icon`) |
| Text fields | `input`, `textarea`, `label`, `form` (react-hook-form + zod) |
| Choices | `select`, `radio-group`, `checkbox`, `switch`, `toggle-group` (Mock/Practice segmented control), `slider` (question count / time) |
| Search pickers | `command` + `popover` (question bank picker, focus‑area chips) |
| Containers | `card`, `separator`, `scroll-area`, `resizable` (chat ↔ editor split), `sheet` (mobile nav, coach panel on mobile), `sidebar` (app shell) |
| Navigation | `tabs`, `navigation-menu` (marketing top bar), `breadcrumb`, `pagination` |
| Disclosure | `accordion` (FAQ, per‑question feedback), `collapsible` (dimension evidence) |
| Overlays | `dialog`, `alert-dialog` (End interview, Delete), `drawer` (mobile), `tooltip`, `hover-card`, `dropdown-menu` (user menu), `popover` |
| Feedback | `sonner` (toasts), `alert`, `progress` (interview progress), `skeleton`, `badge` (verdict, difficulty, status) |
| Identity | `avatar` |
| Data | `table` (history), `chart` (trend and dimension charts) |
| Keyboard hints | `kbd` |
| Auth page | shadcn `login` block pattern (card + form + OAuth buttons) |
| Marketing | built from `card`, `button`, `badge`, `accordion`, `navigation-menu` |

**Custom‑built** (no shadcn equivalent). Each lives in `src/components/app/`, composes shadcn/Radix pieces where possible, and uses `cva` variants and the same tokens:

| Component | Why custom | Built from |
|---|---|---|
| `ScoreRing` | circular score gauge | SVG + tokens (`--score-*`) |
| `ScorePill` | score‑colored badge | shadcn `badge` + score ramp variant |
| `DimensionBar` | labeled score bar with expandable evidence | `progress` + `collapsible` |
| `ChoiceCard` | illustrated selectable card (interview types) | `card` + Radix `RadioGroup` item semantics |
| `ChatBubble` | interviewer/candidate/system message with Markdown + code | `avatar` + react‑markdown + `CodeBlock` |
| `TypingIndicator` | streaming "thinking…" dots | CSS animation |
| `CodeBlock` | highlighted code + copy + language label | rehype‑highlight + `button` + `tooltip` |
| `CodeEditor` | Monaco wrapper with language select and Run | Monaco + `select` + `button` |
| `OutputPanel` | stdout/stderr/exit/time | `tabs` + `scroll-area` + `badge` |
| `PhaseStepper` | coding phase indicator | custom stepper (shadcn has none) |
| `InterviewTimer` | elapsed/remaining with warning state | `badge` + interval hook |
| `FileDrop` | drag‑and‑drop resume upload with preview | `card` + `input type=file` + `progress` |
| `CoachNoteCard` | practice‑mode feedback card | `card` + `badge` + `ScorePill` |
| `EmptyState` | Looper mascot + message + CTA | `card` + `button` |
| `MetricCard` | report metric with borrowed icon (hints, bugs, time, complexity) | `card` |
| `ThemeToggle` | system/light/dark | `dropdown-menu` + `button` |

Also in `src/components/app/`: `Markdown`, `OctodrawBlock` (renders fenced `octodraw` diagrams in the transcript), `StarChips`, `AttachmentThumb`, `Brand` and `FullPageSpinner`. Files are kebab‑case (`score-ring.tsx`).

**Rules**
1. Before building anything, check the shadcn registry (`npx shadcn search`). If a component exists, use it.
2. shadcn components in `src/components/ui/` stay close to upstream. Theme through tokens, not by editing their internals. Local changes are documented at the top of the file.
3. Custom components use the same conventions: `cn()`, `cva` variants, `forwardRef`, Radix for behavior, lucide icons.
4. `/design-system` (dev only) shows the theme tokens, type scale, every shadcn component in use and every custom component, in light and dark. `frontend/DESIGN_SYSTEM.md` documents the rules and the custom components.

## 5. Information architecture

```mermaid
flowchart TD
    M["/ Marketing home"] --> L["/login"]
    M --> P["/privacy · /terms"]
    L --> CB["/auth/callback"]
    CB --> H["/app — Home"]
    H --> N["/app/new — Setup"]
    N --> I["/app/interview/:id"]
    I --> R["/app/report/:id"]
    H --> HI["/app/history"]
    HI --> R
    H --> S["/app/settings"]
    H --> D["/app/drills"]
    H --> AD["/app/admin (admins)"]
```

| Route | Access | Purpose |
|---|---|---|
| `/` | public | marketing home. Signed‑in users see "Open app" |
| `/login` | public | sign in / sign up / magic link / Google / GitHub / reset password |
| `/auth/callback` | public | Supabase OAuth and magic‑link return |
| `/auth/reset` | public | set a new password (from the reset email) |
| `/privacy`, `/terms` | public | legal pages (new copy) |
| `/self-host` | public | self‑hosting guide |
| `/app` | auth | home: start an interview, continue in‑progress sessions, recent scores |
| `/app/new` | auth | setup wizard |
| `/app/interview/:id` | auth | live interview |
| `/app/report/:id` | auth | scorecard |
| `/app/history` | auth | all sessions + trends |
| `/app/drills` | auth | short practice sessions on weak topics |
| `/app/settings` | auth | cards: **AI providers** (bring your own key, default provider), **Saved résumés**, account, appearance (theme), **Voice** (on/off), delete my data |
| `/app/admin` | admin | cost dashboard (§7.5c). In the sidebar only when `/auth/me` returns `isAdmin`; others see "Not available" |
| `/design-system` | dev only | component showcase |

Auth guard: `/app/*` redirects to `/login?next=…` when there's no Supabase session (in `authMode=supabase`). With `authMode=none`, the guard is bypassed.

## 6. Marketing home (`/`)

Clean, Octonote‑style page: white background, near‑black type, hairline dividers, lots of whitespace, purple accents only. The product is shown with live HTML mocks. Sections (`features/marketing/HomePage.tsx`, `sections/*`; everything below the fold is lazy‑loaded):

1. **Top bar** (`app/MarketingLayout.tsx`): logo, a Rounds menu (Coding · System design · Resume & JD), Loopers · Results · Self‑host · FAQ links, theme toggle, "Log in" and "Get started" ("Open app" when signed in). Collapses to a sheet on mobile.
2. **Hero:** rotating headline word + "AI Interviews", one‑line subcopy, "Start practicing free" and "See a sample scorecard"; the **Looper carousel** (the five interviewer personas); a round switcher (tabs) above a window mock that changes per round. A faint dot grid fades out behind it.
3. **Ticker** and **social proof:** headline stats plus a live "interviews completed here" count from `GET /stats`, and logo/school marquees.
4. **Rounds:** one section each for Coding, System design and Resume & JD, with a product mock.
5. **Results:** a scorecard window mock (scores per skill with evidence, per‑question feedback).
6. **Testimonials**, a **self‑host teaser**, **FAQ** (accordion) and a **final CTA**.
7. **Footer:** link columns (rounds, self‑host, FAQ, docs, contributing, privacy, terms, contact) and social links.

## 7. App screens

### 7.1 Home (`/app`)

```
┌ Sidebar (Home · Drills · History · Settings · Admin*) ┬ Site header ───────────────┐
│                     │ Welcome back, {name}                      [ + New interview ] │
│                     │ "Connect an AI provider" nudge (when nothing is usable)       │
│                     │ Section cards: completed · average score · best round · week  │
│                     │ ┌ Score over time (area chart) ──────┐ ┌ Weak spots ───────┐ │
│                     │ └────────────────────────────────────┘ └───────────────────┘ │
│                     │ Recent interviews: data table (5 rows) → report / continue   │
└─────────────────────┴───────────────────────────────────────────────────────────────┘
```

Empty state: a Looper mascot and "Run your first mock interview".

### 7.2 Setup (`/app/new`): a three‑step wizard

1. **Type and mode:** ChoiceCards for the type; a toggle group for Mock / Practice with an explanation; an optional **interview style** (preset, `/presets`) that pre‑fills the next step; and an optional **target company**: a searchable picker of the company interview sets (`/companies`). Choosing one fills in its suggested level, focus, question count and time where the user (or a preset) hasn't set them, and shows its description, values and the "not affiliated" disclaimer. Sets that don't cover the chosen type are hidden.
2. **Details:** role, level (Junior/Mid/Senior/Staff), focus areas (chips), number of questions, time limit.
   - *Coding:* language select and a question picker (from `/questions`: searchable, grouped by difficulty, or "Surprise me").
   - *Resume/JD:* `FileDrop` for the resume (PDF/TXT/MD → `/ingest/resume`, with an editable extracted text preview) and a JD textarea. Above it, a **saved résumé picker** (shown when the user has any) fills the text from `GET /resumes/{id}`. A **"Save to my résumés"** checkbox (remembered in this browser) uploads through `POST /resumes` instead; at the limit, the error links to Settings → Saved résumés.
   - System design also accepts an optional JD.
3. **Review:** summary (including the time limit), provider/model select (from `/providers`; defaults to the provider and model chosen in Settings, else the server default). "Start interview" calls `POST /sessions`, navigates to `/app/interview/:id?autostart=1`, and the interview page sends `action:"start"`.

Validation is inline. State survives a refresh: the step and the short fields (`type`, `mode`, `role`, `level`, `numQuestions`, `timeLimitMin`, `language`, `questionId`, `provider`, `presetId`, `companyId`, `focus`) are in the URL search params; the résumé and JD text are in `sessionStorage` (`setup-long-fields`, cleared once the session is created); the default provider/model (`prefs`) and the "Save to my résumés" choice (`saveResume`) are in `localStorage`.

### 7.3 Interview (`/app/interview/:id`)

**Desktop, coding**

```
┌ Header: title · Q 2/3 ▓▓▓░ · phase: coding · ⏱ 23:41 · [End & get feedback] ┐
├───────────── Chat (40%) ─────────────┬──────── Workspace (60%) ────────────┤
│ Interviewer bubbles (markdown, code)  │ Problem tab | Editor tab            │
│ Candidate bubbles                     │ ┌ Monaco editor (lang select, Run) ┐│
│ [hint chip] [skip chip]               │ │                                  ││
│ ● thinking…                           │ └──────────────────────────────────┘│
│                                       │ Output: stdout / stderr / exit, time│
├ Composer: textarea (Ctrl+Enter) [Send] [Hint] [Skip] [Stop] ┤ Coach panel (practice) │
└───────────────────────────────────────┴──────────────────────────────────────┘
```

- **System design / Resume & JD:** a single centered chat column. Practice mode adds a coach panel on the right.
- **Mobile:** tabs switch between Chat, Code and Coach. The composer stays fixed at the bottom.
- **Phases** (coding) appear as a step indicator: questioning → solving → coding → debugging → evaluating.
- **Coach panel** (practice): a card per answer with score, covered points, gaps and tip.
- **States:**
  - *preparing:* status lines streamed with a Looper mascot animation.
  - *in progress*.
  - *wrapping up:* the closing message plus a prominent "Get feedback" button.
  - *grading:* a progress overlay.
  - *failed:* an error with "Retry".

**Behavior**

| Interaction | Implementation |
|---|---|
| Send | `POST /turn {content}`. The candidate bubble is shown optimistically; the stream renders `delta`s into a live interviewer bubble |
| Hint / Skip | `POST /turn {action}`. Rendered as system chips |
| Stop | `AbortController.abort()`. The server still finishes the turn; the UI refetches the session |
| `question` event | sets the problem tab; loads `starterCode[language]` into the editor if it's empty or unchanged |
| `progress` event | updates the progress bar, phase stepper, hints and timer baseline |
| `tool` event | small inline activity line ("→ Question 2 of 3") |
| Editor change | debounced 1.5s `PUT /code`. A "saved" indicator |
| Run | `POST /run`. Output panel with stdout/stderr, exit code, time; compile errors highlighted |
| Reload / reconnect | `GET /sessions/{id}` restores the transcript, progress, editor code, last run and coach notes |
| End | confirm dialog, then `POST /end` (SSE status) and navigate to the report |
| Shortcuts | Ctrl/Cmd+Enter send · Ctrl/Cmd+' run code · Alt+H hint · Esc stop |
| Timer | client‑side from `startedAt` + server `elapsedS`. Turns amber at 5 minutes left; at 0 the interviewer is told by the server |
| Opening | the first interviewer message greets the candidate and presents the first question together |
| Voice (`useVoice`) | **Mic** toggle in the composer (dictation) and a **Read replies aloud** toggle in the header (remembered in this browser; Esc stops speech). By `speechMode` from `/config`: `browser` uses the Web Speech API and `speechSynthesis`; `local` / `elevenlabs` record audio, stop after a pause, send it to `POST /speech/transcribe`, and play replies from `POST /speech/synthesize` in the Looper's voice. After a 429 `speech_quota` it falls back to the browser's speech for the rest of the page. With voice switched off in Settings, both toggles are hidden and any speech in progress stops |

### 7.4 Report (`/app/report/:id`)

```
┌ Header: ScoreRing 7.4 · verdict badge · type · level · date · [Export .md] [Practice again] ┐
├ Tabs: Overview | Questions | Solution (coding) | Resume (if given) | Transcript ┤
│ Overview: summary · dimension bars (expand → evidence) · custom metrics ·     │
│           metric cards (hints, bugs, time, complexity — borrowed icons) ·      │
│           positives / negatives (two columns) · study plan list               │
│ Questions: accordion per question: score pill, weight, hints, went well,      │
│            to improve, model answer outline                                   │
│ Solution: your solution vs ideal solutions, side by side (CodeBlock, Big‑O,   │
│           pros/cons)                                                          │
│ Resume: section scores (relevance, experience, education, certs) + feedback   │
│ Transcript: full chat with timestamps                                         │
└───────────────────────────────────────────────────────────────────────────────┘
```

### 7.5 History (`/app/history`)

Filter by type, mode and date; a sortable table/list (date, type, level, score, verdict, cost, duration); a trend chart per type; delete with confirmation.

### 7.5a Settings → AI providers (`/app/settings#ai-providers`)

One row per provider (Anthropic Claude, OpenAI) with a status badge (**Your key** / **Server key** / **Not set**), the masked key hint, model and last check, and actions **Add key / Replace / Test / Remove** (remove confirms with an AlertDialog). Add/Replace opens a Dialog: password input with show/hide, link to the provider's key page, model choice (Claude: Select of current models + custom id; OpenAI: required model id), "Verify & save" → `PUT /provider-keys/{provider}`; validation errors show inline, the key is cleared from memory and never rendered again. Below: a **Default provider** RadioGroup (stored in this browser) used by the setup wizard. The setup review step disables providers without a key and links here; the home page shows a dismissible "Connect an AI provider" alert when nothing is usable; `provider_key_required` errors anywhere show an **Add API key** action.

### 7.5b Settings → Saved résumés and Voice

- **Saved résumés** (`/app/settings#saved-resumes`): the user's saved résumés (name, date saved, characters), most recently used first, with inline rename (`PATCH /resumes/{id}`) and delete with confirmation. "Delete my data" also deletes them.
- **Voice:** one Switch, "Voice features", stored per browser (`localStorage` key `voice-enabled`, default on; `useVoiceEnabled` / `setVoiceEnabled`, synced across tabs). The description says where speech is processed for the server's `speechMode`.

### 7.5c Admin (`/app/admin`)

Range toggle (7 / 30 / 90 days), KPI cards (total spend with tokens, sessions, active users, average cost per session), a daily spend bar chart, and tables by model, by agent (estimated cost) and top users, from `GET /admin/costs?days=`.

### 7.6 Login (`/login`)

A split layout: brand panel (logo, mascot, tagline) and an auth card with email/password (sign in / sign up toggle), magic link, Google, GitHub and "Forgot password". Errors are shown inline.

## 8. Application architecture

```
frontend/src/
├── main.tsx                 # merges GET /config, then renders App
├── app/                     # App.tsx (Theme, QueryClient, Tooltip, Auth providers, Toaster, router), routes.tsx (lazy routes + guards), layouts, RouteError
├── lib/
│   ├── config.ts            # window.__APP_CONFIG__ reader + merge of GET /config
│   ├── supabase.ts          # client from runtime config (lazy)
│   ├── api.ts               # fetch wrapper: base URL, Bearer token, error mapping, 401 handling
│   ├── sse.ts               # POST SSE reader (fetch + ReadableStream), parser, abort
│   ├── prefs.ts             # per-browser preferences (default provider/model, save résumé)
│   ├── monaco.ts, octodraw-monaco.ts  # local Monaco bundle, octodraw language
│   ├── provider-errors.ts   # "Add API key" handling for provider_key_required
│   ├── format.ts            # dates, durations, scores
│   └── utils.ts             # cn() helper (shadcn)
├── api/
│   ├── types.ts             # hand-written contract (mirrors backend schemas)
│   ├── openapi.json, schema.gen.ts  # backend OpenAPI + generated types (drift check)
│   └── queries.ts           # React Query hooks + keys
├── features/
│   ├── auth/                # AuthProvider, RequireAuth, Login, Callback, ResetPassword
│   ├── marketing/           # Home + sections/, Privacy, Terms, SelfHost
│   ├── app-home/            # AppHomePage
│   ├── dashboard/           # session stats helpers
│   ├── setup/               # SetupPage (wizard) + setup-schema
│   ├── interview/           # InterviewPage, useInterviewStream, useVoice, ChatPanel, CodingWorkspace, CoachPanel, StarBuilder, whiteboard/
│   ├── report/              # ReportPage, FollowUpTimeline
│   ├── history/
│   ├── drills/              # DrillsPage, WeakSpotsCard
│   ├── admin/               # AdminPage (cost dashboard)
│   ├── settings/            # SettingsPage, ProviderKeysCard, SavedResumesCard, ConnectProviderNudge
│   ├── shared/              # session UI, score trend chart, delete dialog
│   └── design-system/       # /design-system (dev only)
├── components/
│   ├── ui/                  # shadcn/ui components (CLI‑managed, themed by tokens)
│   ├── app/                 # custom components (§4.4), same conventions as shadcn
│   └── *.tsx                # adapted shadcn blocks: app-sidebar, nav-*, site-header, section-cards, chart-area-interactive, data-table
└── styles/globals.css       # Tailwind v4 + shadcn theme variables (light/dark) + fonts
frontend/public/             # config.js, theme-init.js, assets/ (borrowed images/icons)
frontend/tests/              # vitest + Testing Library + MSW (msw.ts)
frontend/e2e/                # Playwright
```

### 8.1 Data and state

| State | Where |
|---|---|
| Server data (sessions, providers, questions, config, résumés, companies, admin costs) | React Query, keys such as `['session', id]`, `['sessions']`, `['providers']`, `['questions']`, `['config']` |
| Voice on/off, read‑aloud | localStorage (`voice-enabled`, `voice-prefs`) |
| Live interview stream | `useInterviewStream(id)`: a reducer with `idle → streaming → idle/error`; holds the pending interviewer text, tool activity and coach notes; on `done` it invalidates `['session', id]` |
| Editor | local state + debounced autosave mutation |
| Auth | `AuthProvider` wrapping `supabase.auth.onAuthStateChange`; `getSession()` supplies the access token to `api.ts` |
| Theme | `next-themes` `ThemeProvider` (system / light / dark), localStorage key `theme`; `public/theme-init.js` applies it before first paint |
| Wizard | URL search params (step + short fields), `sessionStorage` (résumé/JD text), `localStorage` (`prefs`, `saveResume`); see §7.2 |
| Whiteboard | `localStorage` per session (`whiteboard:<id>`, `whiteboard-source:<id>`, `whiteboard-mode:<id>`) |

### 8.2 SSE client (`lib/sse.ts`)

`streamSSE(url, body, {signal, onEvent})`:
1. `fetch` POST with `Accept: text/event-stream` and the bearer token.
2. On a non‑2xx response, parse the error JSON and throw a typed `ApiError`.
3. Read `response.body` with a `TextDecoder`, split events on blank lines, handle `\r\n`, multi‑line `data:`, and `:` comments (heartbeats).
4. `JSON.parse` the data and dispatch by event name.
5. Resolve on `done` or a clean end of stream. Abort through the signal.

It's unit‑tested for chunk boundaries inside events, inside multi‑byte UTF‑8 characters, and across heartbeats.

### 8.3 Auth flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as SPA
    participant SA as Supabase Auth
    participant B as Backend
    U->>F: sign in (email / OAuth)
    F->>SA: supabase.auth.signIn…
    SA-->>F: session (access + refresh token)
    F->>B: GET /api/v1/auth/me (Bearer access token)
    B-->>F: {authMode, userId, email, isAdmin}
    Note over F: supabase-js refreshes the token automatically
    F->>B: any call with 401 → signOut() → /login
```

### 8.4 Runtime configuration

`public/config.js` is the dev default; in the container, `docker-entrypoint.sh` overwrites it at start from `API_BASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `AUTH_MODE` (default `supabase`) and `CONTACT_EMAIL`:

```js
window.__APP_CONFIG__ = {
  apiBaseUrl: "",          // "" = same origin (/api reverse proxy)
  supabaseUrl: "",         // empty values are filled from the backend's GET /api/v1/config
  supabaseAnonKey: "",
  authMode: "supabase",    // or "none" (tests/offline dev); the backend's /config value wins
  contactEmail: "",
};
```

`lib/config.ts` reads it (trailing `/` stripped from `apiBaseUrl`; any `authMode` other than `"none"` means `supabase`) and `mergeServerConfig` applies `GET /config`.

## 9. Accessibility, responsiveness, performance

- **Accessibility:**
  - Semantic landmarks; every interactive element is reachable by keyboard; visible focus ring (`--ring`).
  - Streamed interviewer text uses an `aria-live="polite"` region; the full text is announced when a message completes, not per token.
  - Color is never the only signal: score pills show numbers, and status uses icons plus text.
  - Monaco's accessibility mode is on; the editor has a label.
- **Responsive breakpoints:** 375 / 640 / 768 / 1024 / 1280. The interview workspace switches to tabs below 1024px.
- **Performance:**
  - Lazy routes; Monaco and its workers are loaded only on the interview page (coding).
  - Charts (shadcn `chart` / recharts) are loaded only on report, history and home.
  - Images use explicit dimensions plus `loading="lazy"`.
  - Target: marketing LCP under 2.5s on fast 3G emulation, under 200 KB JS gzip on `/`.

## 10. Security (frontend)

- No third‑party secrets. The Supabase anon key is public by design; data access goes through the backend with RLS.
- Markdown is rendered without raw HTML (`react-markdown` default, no `rehype-raw`), so model output can't inject scripts.
- CSP set by nginx: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self' <API_BASE_URL> <SUPABASE_URL>; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`. Monaco is bundled locally, so no CDN is needed; the theme is applied before first paint by `public/theme-init.js` so `script-src` stays `'self'`.
- Other headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` and `Permissions-Policy: camera=(), microphone=(self), geolocation=()`. The microphone is allowed for the app's own origin so voice dictation works.
- Tokens are kept by supabase‑js in localStorage (its default). The short access‑token lifetime plus refresh limits exposure.

## 11. Testing

| Level | Scope |
|---|---|
| Unit (vitest, `frontend/tests`) | SSE parser, `api.ts` error mapping, setup schema, interview stream reducer, whiteboard code |
| Component (Testing Library) | custom components, setup wizard, marketing, provider keys, saved résumés, companies, admin, voice toggle, octodraw blocks |
| API mocking | MSW handlers (`tests/msw.ts`) + scripted SSE streams |
| E2E (Playwright, `frontend/e2e`) | Vite dev server (:8080) proxying to a backend with the `fake` provider and `AUTH_MODE=none`: setup → start → answer → hint → run code → end → report → history, on desktop and a mobile (Pixel 7) project; marketing page at phone width without horizontal scroll |
| Visual | `/design-system` screenshot diff in light/dark (not set up) |

## 12. Build and deployment

- `npm run build` runs `tsc --noEmit` then `vite build` and outputs static `dist/`.
- **Docker:** `node:22-alpine` build stage → `nginx:1.27-alpine`.
  - nginx: SPA fallback, gzip, immutable cache for `/assets/*`, no cache for `index.html`/`config.js`, security headers + CSP, `/healthz`.
  - `/api/` is proxied to `${BACKEND_URL}` with `proxy_buffering off` and `proxy_read_timeout 3600s` for SSE.
  - `docker-entrypoint.sh` writes `config.js` from `API_BASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `AUTH_MODE`, `CONTACT_EMAIL`, and fills `BACKEND_URL` into the nginx config with envsubst.
- **Local dev:** `npm run dev` (Vite on :5173, proxying `/api` → :8000), with Supabase from `supabase start`.
- **Cloud:**
  - *Option A (default):* the nginx container proxies `/api` to the backend on one domain.
  - *Option B (not packaged):* serve `dist/` from any static host with your own `config.js` (`apiBaseUrl` set to the backend's origin) and the backend's `CORS_ORIGINS` set. The repo has no config for this; the nginx CSP and headers then don't apply.
