import { AlertTriangle, Server } from "lucide-react";
import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CodeSnippet } from "./sections/common";

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "prerequisites", label: "Prerequisites" },
  { id: "install", label: "Install & run" },
  { id: "environment", label: "Environment variables" },
  { id: "byok", label: "Bring your own key" },
  { id: "oauth", label: "Google & GitHub sign-in" },
  { id: "troubleshooting", label: "Troubleshooting" },
];

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 border-t pt-12 text-3xl font-bold tracking-[-0.02em] first:border-t-0 first:pt-0">
      {children}
    </h2>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="relative pl-12">
      <span className="absolute left-0 top-0 grid size-8 place-items-center rounded-full border border-brand/40 bg-brand-soft font-mono text-sm text-brand">{n}</span>
      <h3 className="text-lg font-semibold">{title}</h3>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-muted-foreground">{children}</div>
    </li>
  );
}

const ENV: [string, string, string][] = [
  ["LLM_PROVIDER", "anthropic", "Default model provider for new interviews: anthropic, openai or ollama"],
  ["OLLAMA_BASE_URL / OLLAMA_MODEL", "— / qwen3:8b", "Local models with Ollama; set the URL (e.g. http://127.0.0.1:11434) to enable"],
  ["SPEECH_MODE / WHISPER_MODEL", "browser / small.en", "local = Whisper speech-to-text and Kokoro voices on the server (needs the speech extra); elevenlabs = ElevenLabs voices"],
  ["ELEVENLABS_API_KEY / ELEVENLABS_VOICES", "— / —", "Key for SPEECH_MODE=elevenlabs (without it voice falls back to the browser); optional JSON map of Looper to voice id"],
  ["SPEECH_DAILY_CHARS_PER_USER / SPEECH_DAILY_TRANSCRIBES_PER_USER", "20000 / 200", "Daily ElevenLabs caps per user: read-aloud characters and dictations (in memory, reset at UTC midnight)"],
  ["ANTHROPIC_API_KEY / ANTHROPIC_MODEL", "— / claude-opus-5-5", "Claude credentials and model"],
  ["OPENAI_API_KEY / OPENAI_MODEL", "— / —", "OpenAI credentials; set the model id you want"],
  ["DATABASE_URL", "postgresql+asyncpg://postgres:postgres@127.0.0.1:54322/postgres", "Supabase Postgres (local CLI default; use the pooler URL in the cloud)"],
  ["AUTH_MODE", "supabase", "supabase, or none for offline previews (refused in production)"],
  ["SUPABASE_URL / SUPABASE_ANON_KEY", "http://127.0.0.1:54321 / —", "From `supabase status`; the anon key is public"],
  ["ADMIN_EMAILS", "—", "Comma-separated emails that can open the cost dashboard at /app/admin (the local user always can with AUTH_MODE=none)"],
  ["SANDBOX_MODE", "local", "local (dev only), remote (sandbox service) or off"],
  ["SANDBOX_URL / SANDBOX_TOKEN", "http://localhost:8100 / —", "Sandbox service address and shared token"],
  ["KEY_ENCRYPTION_SECRET", "—", "Encrypts users' own API keys at rest; required in production when user keys are on"],
  ["ALLOW_USER_KEYS / ALLOW_SERVER_KEYS", "true / true", "Let users add their own Claude/OpenAI keys; fall back to the server's keys"],
  ["SERVER_KEY_FREE_SESSIONS", "— (no limit)", "Free interviews per user on the server's keys before they must add their own; admins are exempt"],
  ["MAX_SAVED_RESUMES", "5", "Résumés each user can save for reuse (extracted text only)"],
  ["CORS_ORIGINS", "—", "Only when the frontend is served from another origin"],
];

export default function SelfHostPage() {
  return (
    <div className="px-4 py-14 md:px-6 md:py-20">
      <div className="mx-auto max-w-[1200px]">
        <header className="max-w-3xl">
          <Badge variant="secondary" className="rounded-full bg-brand-soft px-3 py-1 text-sm text-brand">
            <Server className="size-3.5" /> Self-host guide
          </Badge>
          <h1 className="mt-4 text-5xl font-bold tracking-[-0.04em] md:text-6xl">Run Fulloop yourself.</h1>
          <p className="mt-5 text-xl leading-relaxed text-muted-foreground">
            Everything you need to run the AI interview loop on your laptop or in the cloud: React frontend, FastAPI backend with the Looper agents, a code sandbox, and Supabase for auth and data.
          </p>
        </header>

        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_1fr]">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-28">
              <p className="mb-3 text-sm font-semibold">On this page</p>
              <ul className="space-y-2 border-l text-[15px]">
                {TOC.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="-ml-px block border-l border-transparent pl-4 text-muted-foreground hover:border-brand hover:text-foreground">
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <article className="min-w-0 max-w-3xl space-y-10">
            <section className="space-y-5">
              <H2 id="overview">Overview</H2>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["frontend/", "React + shadcn/ui SPA, served by nginx in production"],
                  ["backend/", "FastAPI API, Looper agents and agent loop, Claude/OpenAI providers"],
                  ["backend/sandbox_service/", "Isolated code runner for Python, JS/TS, Java, C++, Go"],
                  ["supabase/", "Supabase CLI project: Auth + Postgres for local use"],
                ].map(([k, v]) => (
                  <Card key={k} className="gap-1 py-4 shadow-none">
                    <CardContent className="px-4">
                      <p className="font-mono text-sm text-brand">{k}</p>
                      <p className="mt-1 text-[15px] text-muted-foreground">{v}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section className="space-y-5">
              <H2 id="prerequisites">Prerequisites</H2>
              <ul className="list-disc space-y-2 pl-6 text-base text-muted-foreground">
                <li>Python 3.12+ and Node 22+. That's all for the one-command local setup.</li>
                <li>For the full stack: Docker Desktop and the Supabase CLI</li>
                <li>Optional: an Anthropic or OpenAI API key. Locally, Ollama models work without one.</li>
              </ul>
            </section>

            <section className="space-y-6">
              <H2 id="install">Install & run</H2>
              <Tabs defaultValue="local">
                <TabsList className="h-11">
                  <TabsTrigger value="local" className="px-4 text-[15px]">Local (dev)</TabsTrigger>
                  <TabsTrigger value="docker" className="px-4 text-[15px]">Docker Compose</TabsTrigger>
                  <TabsTrigger value="railway" className="px-4 text-[15px]">Railway + Supabase</TabsTrigger>
                </TabsList>

                <TabsContent value="local" className="mt-6">
                  <ol className="space-y-8">
                    <Step n={1} title="One command">
                      <p>
                        Installs what's missing, then starts everything on your machine: a local AI model with Ollama, local speech (Whisper for dictation, Kokoro voices
                        for the Loopers), the backend and the frontend. It picks a model that fits your memory and opens the app. No accounts, no API keys, and nothing
                        leaves your machine.
                      </p>
                      <CodeSnippet code={"git clone https://github.com/CoderCouple/fulloop-ai-agent\ncd fulloop-ai-agent\n./dev.sh"} />
                      <p className="text-[15px]">
                        The first run downloads the model (about 5–19 GB depending on memory) and the speech models (about 0.8 GB). Options:{" "}
                        <code className="font-mono text-foreground">--no-ollama</code>, <code className="font-mono text-foreground">--no-speech</code>,{" "}
                        <code className="font-mono text-foreground">OLLAMA_MODEL=qwen3:14b ./dev.sh</code>. You can still add a Claude or OpenAI key in Settings.
                      </p>
                    </Step>
                    <Step n={2} title="Full stack instead: start Supabase (Auth + Postgres)">
                      <p>The first run pulls the images and prints the API URL, DB URL and keys. Studio opens at :54323 and sign-up emails land in the local inbox at :54324.</p>
                      <CodeSnippet code={"supabase start\nsupabase status"} />
                    </Step>
                    <Step n={3} title="Run the backend">
                      <p>Create <code className="font-mono text-foreground">backend/.env</code> (see the variables below), then start the API. Tables are created on startup with row-level security enabled.</p>
                      <CodeSnippet code={'cd backend\npython3 -m venv .venv\n.venv/bin/pip install -e ".[all,dev]"\n.venv/bin/uvicorn app.main:app --reload --port 8000'} />
                    </Step>
                    <Step n={4} title="Run the frontend">
                      <p>The dev server proxies /api to the backend on :8000. API docs are at http://localhost:8000/api/docs.</p>
                      <CodeSnippet code={"cd frontend\nnpm install\nnpm run dev   # http://localhost:5173"} />
                    </Step>
                  </ol>
                </TabsContent>

                <TabsContent value="docker" className="mt-6">
                  <ol className="space-y-8">
                    <Step n={1} title="Start Supabase">
                      <CodeSnippet code="supabase start" />
                    </Step>
                    <Step n={2} title="Build and start the stack">
                      <p>Frontend (nginx) on :8080, plus the backend and the sandbox. The sandbox runs on an internal-only network with a read-only filesystem, all capabilities dropped and memory/PID limits.</p>
                      <CodeSnippet code={"docker compose up --build   # http://localhost:8080"} />
                    </Step>
                  </ol>
                </TabsContent>

                <TabsContent value="railway" className="mt-6">
                  <ol className="space-y-8">
                    <Step n={1} title="Create a Supabase project">
                      <p>Copy the pooler connection string (transaction mode) as <code className="font-mono text-foreground">postgresql+asyncpg://…</code>, the project URL and the anon key. Set the Site URL and redirect URLs to your Railway frontend domain.</p>
                    </Step>
                    <Step n={2} title="Create three Railway services from the repo">
                      <div className="overflow-hidden rounded-xl border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Service</TableHead>
                              <TableHead>Root / config</TableHead>
                              <TableHead>Public?</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            <TableRow>
                              <TableCell className="font-mono">sandbox</TableCell>
                              <TableCell className="font-mono text-sm">/backend · sandbox_service/railway.toml</TableCell>
                              <TableCell>No (private)</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-mono">backend</TableCell>
                              <TableCell className="font-mono text-sm">/backend · railway.toml</TableCell>
                              <TableCell>Optional</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-mono">frontend</TableCell>
                              <TableCell className="font-mono text-sm">/frontend · railway.toml</TableCell>
                              <TableCell>Yes</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </div>
                    </Step>
                    <Step n={3} title="Wire them over the private network">
                      <CodeSnippet
                        label="backend variables"
                        code={"ENV=production\nSANDBOX_MODE=remote\nSANDBOX_URL=http://sandbox.railway.internal:8100\nSANDBOX_TOKEN=<same value as the sandbox service>"}
                      />
                      <CodeSnippet label="frontend variables" code={"BACKEND_URL=http://backend.railway.internal:8000\nSUPABASE_URL=https://<project>.supabase.co\nSUPABASE_ANON_KEY=<anon key>\nAUTH_MODE=supabase"} />
                      <Alert>
                        <AlertTriangle className="size-4" />
                        <AlertTitle>Sandbox isolation on Railway</AlertTitle>
                        <AlertDescription>
                          Railway doesn't support Docker's network-off and capability-drop settings. There the sandbox relies on per-run resource limits, a non-root user, a private-only service and the shared token. For stronger isolation, run it where you control container flags.
                        </AlertDescription>
                      </Alert>
                    </Step>
                  </ol>
                </TabsContent>
              </Tabs>
            </section>

            <section className="space-y-5">
              <H2 id="environment">Environment variables</H2>
              <p className="text-base text-muted-foreground">
                Set these in <code className="font-mono text-foreground">backend/.env</code> locally, or as service variables in the cloud. Secrets stay on the backend; the browser only gets the API URL and the Supabase URL and anon key.
              </p>
              <div className="overflow-x-auto rounded-xl border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Variable</TableHead>
                      <TableHead>Default</TableHead>
                      <TableHead>What it does</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ENV.map(([k, d, w]) => (
                      <TableRow key={k}>
                        <TableCell className="whitespace-nowrap font-mono text-sm">{k}</TableCell>
                        <TableCell className="max-w-[220px] break-all font-mono text-xs text-muted-foreground">{d}</TableCell>
                        <TableCell className="min-w-[220px] whitespace-normal text-sm">{w}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>

            <section className="space-y-4">
              <H2 id="byok">Bring your own key</H2>
              <p className="text-muted-foreground">
                Each user can connect their own Anthropic Claude or OpenAI API key in <span className="font-medium text-foreground">Settings → AI providers</span>.
                Keys are checked with a read-only request, encrypted with AES-256-GCM, never shown again (only a hint like{" "}
                <code className="font-mono text-sm">sk-ant-…a1b2</code>) and used only for that user's interviews.
              </p>
              <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
                <li>
                  <code className="font-mono text-sm text-foreground">KEY_ENCRYPTION_SECRET</code>: a long random string (e.g. <code className="font-mono text-sm">openssl rand -base64 48</code>). Required in production; changing it makes stored keys unreadable, so users would need to add them again.
                </li>
                <li>
                  <code className="font-mono text-sm text-foreground">ALLOW_SERVER_KEYS=false</code>: for hosted deployments where every user must bring their own key; the server's <code className="font-mono text-sm">ANTHROPIC_API_KEY</code>/<code className="font-mono text-sm">OPENAI_API_KEY</code> are then never used for users.
                </li>
                <li>
                  <code className="font-mono text-sm text-foreground">SERVER_KEY_FREE_SESSIONS=1</code>: keep the server's key on, but give each user one free interview on it; after that they add their own key.
                </li>
                <li>
                  <code className="font-mono text-sm text-foreground">ALLOW_USER_KEYS=false</code>: turns personal keys off; everyone uses the server's keys.
                </li>
              </ul>
            </section>

            <section className="space-y-5">
              <H2 id="oauth">Google & GitHub sign-in</H2>
              <ol className="space-y-8">
                <Step n={1} title="Create the OAuth apps">
                  <p>Create a Google OAuth client and a GitHub OAuth app. Callback: http://127.0.0.1:54321/auth/v1/callback locally, or https://&lt;project&gt;.supabase.co/auth/v1/callback in the cloud.</p>
                </Step>
                <Step n={2} title="Local: enable them in supabase/config.toml">
                  <CodeSnippet
                    label="supabase/config.toml"
                    code={'[auth.external.github]\nenabled = true\nclient_id = "env(SUPABASE_AUTH_EXTERNAL_GITHUB_CLIENT_ID)"\nsecret = "env(SUPABASE_AUTH_EXTERNAL_GITHUB_SECRET)"'}
                  />
                  <p>Put the values in supabase/.env (git-ignored), then run supabase stop && supabase start.</p>
                </Step>
                <Step n={3} title="Cloud: enable them in the Supabase dashboard">
                  <p>Authentication → Providers. Add your frontend URL plus /auth/callback to the redirect URLs.</p>
                </Step>
              </ol>
            </section>

            <section className="space-y-5">
              <H2 id="troubleshooting">Troubleshooting</H2>
              <Accordion type="single" collapsible>
                {[
                  ["Port 8000 or 5173 is already in use", "Another app is on those ports. Start the backend on another port and point the dev proxy at it: API_PROXY_TARGET=http://127.0.0.1:8010 npx vite --port 5180."],
                  ["supabase start fails", "Docker Desktop must be running. Check docker info, then retry. supabase status shows the URLs and keys again."],
                  ["Every API call returns 401", "Check SUPABASE_URL on the backend matches the project that issued the token (the issuer is checked). Legacy HS256 projects also need SUPABASE_JWT_SECRET."],
                  ["Sign-in works but the browser blocks Supabase calls", "The frontend's Content-Security-Policy allows SUPABASE_URL; set it on the frontend container too, not only the backend."],
                  ["Backend refuses to start in production", "ENV=production rejects AUTH_MODE=none and SANDBOX_MODE=local. Use Supabase auth and the remote sandbox."],
                  ["Run code says the runner is unavailable", "Check SANDBOX_MODE and SANDBOX_URL, and that SANDBOX_TOKEN matches on both services."],
                ].map(([q, a]) => (
                  <AccordionItem key={q} value={q}>
                    <AccordionTrigger className="text-base">{q}</AccordionTrigger>
                    <AccordionContent className="text-base leading-relaxed text-muted-foreground">{a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
