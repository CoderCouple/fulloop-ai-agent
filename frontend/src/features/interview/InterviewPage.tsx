import { ArrowLeft, FileText, Flag, KeyRound, Loader2, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useDefaultLayout } from "react-resizable-panels";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useAppConfig, useSession } from "@/api/queries";
import type { Language, SessionDetail } from "@/api/types";
import { interviewerFor, Logo } from "@/components/app/brand";
import { KEY_SETTINGS_PATH } from "@/lib/provider-errors";
import { FullPageSpinner } from "@/components/app/full-page-spinner";
import { InterviewTimer } from "@/components/app/interview-timer";
import { PhaseStepper } from "@/components/app/phase-stepper";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LEVEL_LABEL, TYPE_LABEL } from "@/lib/format";
import { ChatPanel } from "./ChatPanel";
import { CoachPanel } from "./CoachPanel";
import { CodingWorkspace } from "./CodingWorkspace";
import { Composer } from "./Composer";
import { StarBuilder } from "./StarBuilder";
import { useInterviewStream } from "./useInterviewStream";
import { useVoice } from "./useVoice";
import type { WhiteboardExporter } from "./whiteboard/Whiteboard";

// OctoDraw is only loaded for system design rounds.
const Whiteboard = lazy(() => import("./whiteboard/Whiteboard"));

const ALL_LANGS: Language[] = ["python", "javascript", "typescript", "java", "cpp", "go"];

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesktop(mql.matches);
    mql.addEventListener("change", on);
    return () => mql.removeEventListener("change", on);
  }, []);
  return desktop;
}

export default function InterviewPage() {
  const { id = "" } = useParams();
  const { data: session, isLoading, error } = useSession(id);
  if (isLoading) return <FullPageSpinner label="Loading interview…" />;
  if (error || !session)
    return (
      <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-4 p-6">
        <Alert variant="destructive">
          <AlertTitle>Interview not found</AlertTitle>
          <AlertDescription>{error?.message ?? "This interview doesn't exist or isn't yours."}</AlertDescription>
        </Alert>
        <Button asChild>
          <Link to="/app">Back to home</Link>
        </Button>
      </main>
    );
  return <InterviewWorkspace session={session} />;
}

function InterviewWorkspace({ session }: { session: SessionDetail }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: config } = useAppConfig();
  const { state, start, send, hint, skip, end, stop, clearError } = useInterviewStream(session.id);
  const desktop = useIsDesktop();
  const autostarted = useRef(false);
  const voice = useVoice({ persona: interviewerFor(session.interviewType).name.toLowerCase() });
  const [exporter, setExporter] = useState<WhiteboardExporter | null>(null);
  const onBoardReady = useCallback((e: WhiteboardExporter) => setExporter(e), []);
  const [inject, setInject] = useState<{ text: string; nonce: number } | null>(null);
  const starComposed = useRef(false);
  const [starReset, setStarReset] = useState(0);

  const status = state.serverStatus && state.status !== "idle" ? state.serverStatus : session.status;
  const progress = state.progress ?? session.progress;
  const question = state.question ?? session.currentQuestion;
  const coach = [...session.coachNotes, ...state.coach.filter((c) => !session.coachNotes.some((n) => n.questionId === c.questionId && n.tip === c.tip))];
  const streaming = state.status === "streaming";
  const isCoding = session.interviewType === "coding";
  const isDesign = session.interviewType === "system_design";
  const isResume = session.interviewType === "resume_jd";
  const isPractice = session.mode === "practice";
  const notStarted = session.status === "preparing" && session.messages.length === 0;
  const canAnswer = status === "in_progress" && !notStarted;

  // Auto-start after setup. Scheduled on the next tick and cancelled in cleanup, so React
  // StrictMode's mount → unmount → remount in dev doesn't abort the only start request.
  useEffect(() => {
    if (autostarted.current || !notStarted || streaming || params.get("autostart") !== "1") return;
    const timer = window.setTimeout(() => {
      autostarted.current = true;
      params.delete("autostart");
      setParams(params, { replace: true });
      void start();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [notStarted, params, setParams, start, streaming]);

  // Read-aloud failures (e.g. the daily voice allowance is used up) show once; the interview carries on.
  useEffect(() => {
    if (voice.error) toast.error(voice.error);
  }, [voice.error]);

  // Read each new interviewer message aloud (when enabled); not the ones already there on load.
  const lastSpoken = useRef<number | null>(session.messages.at(-1)?.id ?? null);
  useEffect(() => {
    const last = [...session.messages].reverse().find((m) => m.role === "assistant");
    if (!last || last.id === lastSpoken.current) return;
    lastSpoken.current = last.id;
    voice.speak(last.content);
  }, [session.messages, voice]);

  const sendAnswer = useCallback(
    (text: string, attachments?: Parameters<typeof send>[1]) => {
      void send(text, attachments);
      if (starComposed.current) {
        starComposed.current = false;
        setStarReset((n) => n + 1);
      }
    },
    [send],
  );

  // Grading finished → report.
  useEffect(() => {
    if (session.status === "completed" && session.report) navigate(`/app/report/${session.id}`, { replace: true });
  }, [session.status, session.report, session.id, navigate]);

  const chat = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1">
        {notStarted && !streaming ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
            <img src={interviewerFor(session.interviewType).src} alt={interviewerFor(session.interviewType).name} className="size-24 rounded-full object-cover" />
            <p className="text-h3">Ready when you are</p>
            <p className="max-w-sm text-muted-foreground">The interviewer will prepare questions for your setup, then introduce the first one.</p>
            <Button onClick={() => void start()}>Start interview</Button>
          </div>
        ) : (
          <ChatPanel sessionId={session.id} messages={session.messages} stream={state} interviewType={session.interviewType} />
        )}
      </div>
      {status === "wrapping_up" && !streaming && (
        <div className="border-t bg-accent/50 p-3">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 sm:flex-row">
            <p className="flex-1 text-sm">The interview is wrapping up. Get your scorecard when you're ready.</p>
            <Button onClick={() => void end()}>
              <FileText /> Get feedback
            </Button>
          </div>
        </div>
      )}
      <Composer
        disabled={!canAnswer}
        streaming={streaming}
        onSend={sendAnswer}
        onHint={() => void hint()}
        onSkip={() => void skip()}
        onStop={stop}
        inject={inject}
        diagram={isDesign ? exporter : null}
      />
    </div>
  );

  const workspace = isDesign ? (
    <Suspense fallback={<Skeleton className="m-4 h-[calc(100%-2rem)] rounded-xl" />}>
      <Whiteboard sessionId={session.id} onReady={onBoardReady} readOnly={!canAnswer && !notStarted} />
    </Suspense>
  ) : isResume ? (
    <StarBuilder
      sessionId={session.id}
      disabled={!canAnswer}
      resetSignal={starReset}
      onCompose={(md) => {
        starComposed.current = true;
        setInject({ text: md, nonce: Date.now() });
      }}
    />
  ) : isCoding ? (
    <CodingWorkspace
      sessionId={session.id}
      question={question}
      initialCode={session.code?.code ?? null}
      initialLanguage={session.code?.language ?? session.language ?? "python"}
      initialRun={session.lastRun}
      languages={config?.languages?.length ? config.languages : ALL_LANGS}
      sandboxEnabled={config?.sandboxEnabled ?? true}
      readOnly={!canAnswer}
    />
  ) : null;
  const coachPanel = isPractice ? <CoachPanel notes={coach} question={question} /> : null;

  return (
    <div className="flex h-svh flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-card px-3 py-2 sm:px-4">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link to="/app" aria-label="Back to home">
            <ArrowLeft />
          </Link>
        </Button>
        <Link to="/app" className="hidden md:block" aria-label="Home">
          <Logo className="[&_span_span:last-child]:hidden" />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {TYPE_LABEL[session.interviewType]} · {LEVEL_LABEL[session.level]}
          </p>
          <p className="text-xs text-muted-foreground">{session.mode === "mock" ? "Mock" : "Practice"} · {session.role}</p>
        </div>
        {progress.total > 0 && (
          <div className="flex min-w-32 items-center gap-2">
            <span className="text-xs tabular-nums text-muted-foreground">
              Q {Math.max(progress.current, 0)}/{progress.total}
            </span>
            <Progress value={(Math.max(progress.current, 0) / progress.total) * 100} className="h-1.5 w-20" aria-label="Question progress" />
          </div>
        )}
        {isResume && progress.followUpsRequired != null && progress.current > 0 && (
          <Badge variant="outline" className="tabular-nums">
            Follow-up {Math.min(progress.followUps ?? 0, progress.followUpsRequired)} of {progress.followUpsRequired}
          </Badge>
        )}
        {isCoding && <PhaseStepper phase={progress.phase} className="hidden xl:flex" />}
        {progress.hintsUsed > 0 && <Badge variant="secondary">{progress.hintsUsed} hint{progress.hintsUsed > 1 ? "s" : ""}</Badge>}
        <div className="ml-auto flex items-center gap-2">
          <InterviewTimer elapsedS={progress.elapsedS} limitS={progress.timeLimitS} running={status === "in_progress"} />
          {voice.canSpeak && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle size="sm" pressed={voice.readAloud} onPressedChange={voice.setReadAloud} aria-label="Read replies aloud">
                  {voice.readAloud ? <Volume2 /> : <VolumeX />}
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>{voice.readAloud ? "Reading replies aloud (Esc to stop)" : "Read replies aloud"}</TooltipContent>
            </Tooltip>
          )}
          <ThemeToggle />
          {["in_progress", "wrapping_up"].includes(status) && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" disabled={streaming} aria-label="End & get feedback">
                  <Flag /> <span className="hidden sm:inline">End & get feedback</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>End the interview?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You'll get your scorecard now. Questions you haven't reached are scored as skipped.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep going</AlertDialogCancel>
                  <AlertDialogAction onClick={() => void end()}>End & get feedback</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </header>

      {(state.error || (session.status === "failed" && !streaming)) && (
        <Alert variant="destructive" className="rounded-none border-x-0 border-t-0">
          <AlertTitle>{session.status === "failed" ? "The interview couldn't continue" : "Something went wrong"}</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-2">
            {state.error?.message ?? session.error ?? "Please try again."}
            {(state.error?.code === "provider_key_required" || /AI providers/.test(session.error ?? "")) && (
              <Button size="sm" asChild>
                <Link to={KEY_SETTINGS_PATH}>
                  <KeyRound /> Add API key
                </Link>
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                clearError();
                if (session.status === "failed" || notStarted) void start();
              }}
            >
              <RotateCcw /> {session.status === "failed" || notStarted ? "Retry" : "Dismiss"}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {(state.kind === "end" && streaming) || session.status === "grading" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center" role="status">
          <img src={interviewerFor(session.interviewType).src} alt="" className="size-28 animate-pulse rounded-full object-cover" />
          <p className="text-h3">Grading your interview…</p>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> {state.statusLine ?? "Reviewing your answers and code"}
          </p>
        </div>
      ) : desktop ? (
        <DesktopPanels workspace={workspace} chat={chat} coach={coachPanel} layoutId={`interview-${session.interviewType}-${isPractice ? "practice" : "mock"}`} />
      ) : (
        <Tabs defaultValue={workspace ? "work" : "chat"} className="flex min-h-0 flex-1 flex-col gap-0">
          <TabsList className="mx-3 mt-2 w-[calc(100%-1.5rem)]">
            {workspace && <TabsTrigger value="work">{isCoding ? "Code" : isDesign ? "Whiteboard" : "STAR"}</TabsTrigger>}
            <TabsTrigger value="chat">Chat</TabsTrigger>
            {coachPanel && <TabsTrigger value="coach">Coach</TabsTrigger>}
          </TabsList>
          {workspace && (
            <TabsContent value="work" className="min-h-0 flex-1 data-[state=inactive]:hidden" forceMount>
              {workspace}
            </TabsContent>
          )}
          <TabsContent value="chat" className="min-h-0 flex-1 data-[state=inactive]:hidden" forceMount>
            {chat}
          </TabsContent>
          {coachPanel && (
            <TabsContent value="coach" className="min-h-0 flex-1">
              {coachPanel}
            </TabsContent>
          )}
        </Tabs>
      )}
    </div>
  );
}

/** Workspace (code / whiteboard / STAR) LEFT, chat + composer RIGHT, coach far right. Sizes persist per layout. */
function DesktopPanels({ workspace, chat, coach, layoutId }: { workspace: React.ReactNode; chat: React.ReactNode; coach: React.ReactNode; layoutId: string }) {
  const panelIds = [workspace ? "workspace" : null, "chat", coach ? "coach" : null].filter(Boolean) as string[];
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ id: layoutId, panelIds });
  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1" defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
      {workspace && (
        <>
          <ResizablePanel id="workspace" defaultSize={coach ? "45%" : "58%"} minSize="25%">
            {workspace}
          </ResizablePanel>
          <ResizableHandle withHandle />
        </>
      )}
      <ResizablePanel id="chat" defaultSize={workspace ? (coach ? "33%" : "42%") : coach ? "70%" : "100%"} minSize="25%">
        {chat}
      </ResizablePanel>
      {coach && (
        <>
          <ResizableHandle withHandle />
          <ResizablePanel id="coach" defaultSize={workspace ? "22%" : "30%"} minSize="15%">
            {coach}
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );
}
