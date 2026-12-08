# Design system

**shadcn/ui first, custom only when missing.** It is themed with the Fulloop palette and lives in this repo.
To see everything live, run `npm run dev` and open **`/design-system`** (development builds only).

## Rules

1. **Search before you build.** Run `npx shadcn@4.23.0 search <name>` or check the registry. If a component exists, add it with `npx shadcn@4.23.0 add <name>` (it lands in `src/components/ui/`).
2. **Keep `components/ui/` close to upstream.** Theme through CSS variables, not by editing component internals. If you must change one, add a comment at the top of the file explaining why.
3. **Custom components live in `src/components/app/`.** Use shadcn's conventions: `cn()` for classes, `cva` for variants, Radix for behavior, lucide for icons, semantic tokens for color.
4. **Screens never hard-code colors.** Use tokens (`bg-card`, `text-muted-foreground`, `bg-primary`, `text-success`, `bg-score-3`…). Dark mode then comes for free.
5. **Accessibility:**
   - Every icon-only button needs an `aria-label`.
   - Scores always show the number, so color is never the only signal.
   - Streamed text is announced once, when the message completes.

## Tokens (`src/styles/globals.css`)

shadcn variable names, with light and dark values:

| Group | Tokens |
|---|---|
| Surfaces | `--background` (#eaeaea / #141414), `--card`, `--popover`, `--muted`, `--secondary`, `--accent` |
| Text | `--foreground` (#3b3b3b / #ececec), `--muted-foreground`, `--*-foreground` |
| Brand | `--primary` (#473bce, Fulloop purple), `--ring`, `--accent-foreground` (#322892) |
| Status | `--destructive`, `--success`, `--warning`, `--info` |
| Scores | `--score-1…5` (red → green ramp; use `scoreBucket()` from `lib/format`) |
| Charts | `--chart-1…5` |
| Raw palette | `brand-50…900`, `neutral-50…950` (marketing visuals only) |

- **Radius:** `--radius` 10px (`rounded-sm/md/lg/xl`).
- **Font:** Poppins 400–700 (self-hosted). Mono: JetBrains Mono → system mono.

## Typography utilities

`text-display` · `text-h1` · `text-h2` · `text-h3` · `text-body-lg` · `text-body` · `text-body-sm`. Each is responsive, mobile → desktop.

## shadcn/ui components in use

accordion · alert · alert-dialog · avatar · badge · breadcrumb · button · card · chart · checkbox · collapsible · command ·
dialog · drawer · dropdown-menu · form · hover-card · input · kbd · label · navigation-menu · pagination · popover ·
progress · radio-group · resizable · scroll-area · select · separator · sheet · sidebar · skeleton · slider · sonner ·
switch · table · tabs · textarea · toggle · toggle-group · tooltip

## Custom components (`src/components/app/`)

| Component | Purpose | Built from |
|---|---|---|
| `ScoreRing` | circular score gauge | SVG + score tokens |
| `ScorePill` | score badge, colored by bucket | `cva` |
| `DimensionBar` | labeled score bar + expandable evidence | `collapsible` |
| `ChoiceCard` / `ChoiceCardGroup` | illustrated radio cards | Radix RadioGroup |
| `ChatBubble` | interviewer/candidate/system messages | `avatar` + `MarkdownContent` |
| `MarkdownContent` | safe Markdown (no raw HTML) + code highlighting | react-markdown + `CodeBlock` |
| `CodeBlock` | highlighted code with copy | highlight.js + `button` + `tooltip` |
| `CodeEditor` | Monaco (bundled locally) + language select + Run | Monaco + `select` + `button` |
| `OutputPanel` | stdout/stderr/exit/time | `tabs` + `scroll-area` + `badge` |
| `PhaseStepper` | coding phase indicator | custom |
| `InterviewTimer` | remaining time with warning state | `badge` |
| `TypingIndicator` | "thinking…" dots | CSS |
| `FileDrop` | drag-and-drop upload with size check | `button` + input |
| `CoachNoteCard` | practice-mode feedback | `card` + `ScorePill` |
| `MetricCard` | report metric with a borrowed icon | `card` |
| `EmptyState` | Looper mascot + message + CTA | `card` |
| `ThemeToggle` | light/dark/system | `dropdown-menu` (next-themes) |
| `Logo`, `Looper`, `assets` | borrowed brand assets | — |
