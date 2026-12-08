import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useRunCode, useSaveCode } from "@/api/queries";
import type { Language, PublicQuestion, RunResult } from "@/api/types";
import { MarkdownContent } from "@/components/app/markdown";
import { FullPageSpinner } from "@/components/app/full-page-spinner";
import { OutputPanel } from "@/components/app/output-panel";
import { Badge } from "@/components/ui/badge";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CodeEditor = lazy(() => import("@/components/app/code-editor"));

export interface CodingWorkspaceProps {
  sessionId: string;
  question: PublicQuestion | null;
  initialCode: string | null;
  initialLanguage: Language;
  initialRun: RunResult | null;
  languages: Language[];
  sandboxEnabled: boolean;
  readOnly?: boolean;
}

/** Problem statement + Monaco editor + output. Autosaves (debounced 1.5s) and runs code in the sandbox. */
export function CodingWorkspace({
  sessionId,
  question,
  initialCode,
  initialLanguage,
  initialRun,
  languages,
  sandboxEnabled,
  readOnly,
}: CodingWorkspaceProps) {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const starter = useCallback((q: PublicQuestion | null, lang: Language) => q?.starterCode?.[lang] ?? "", []);
  const [code, setCode] = useState<string>(() => initialCode ?? starter(question, initialLanguage));
  const [tab, setTab] = useState(question ? "code" : "problem");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [result, setResult] = useState<RunResult | null>(initialRun);
  const lastStarter = useRef(starter(question, initialLanguage));
  const lastQuestionId = useRef(question?.id);
  const save = useSaveCode(sessionId);
  const run = useRunCode(sessionId);

  // New question: load its starter code if the editor is empty or still holds the previous starter.
  useEffect(() => {
    if (!question || question.id === lastQuestionId.current) return;
    lastQuestionId.current = question.id;
    const s = starter(question, language);
    setCode((cur) => (!cur.trim() || cur === lastStarter.current ? s : cur));
    lastStarter.current = s;
    setTab("problem");
  }, [question, language, starter]);

  // Debounced autosave.
  const first = useRef(true);
  useEffect(() => {
    if (first.current || readOnly) {
      first.current = false;
      return;
    }
    setSaveState("saving");
    const t = setTimeout(() => {
      save.mutate({ language, code }, { onSuccess: () => setSaveState("saved"), onError: () => setSaveState("error") });
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, language]);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    const s = starter(question, lang);
    if (!code.trim() || code === lastStarter.current) setCode(s);
    lastStarter.current = s;
  };

  const onRun = () => {
    if (!sandboxEnabled || run.isPending) return;
    run.mutate(
      { language, code, stdin: "" },
      { onSuccess: setResult, onError: (e) => toast.error(e.message) },
    );
  };

  return (
    <Tabs value={tab} onValueChange={setTab} className="flex h-full min-h-0 flex-col gap-0">
      <div className="flex items-center gap-2 border-b bg-card px-3 py-1.5">
        <TabsList className="h-8">
          <TabsTrigger value="problem">Problem</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        {question && (
          <span className="ml-2 truncate text-sm font-medium">
            {question.title}
            {question.difficulty && (
              <Badge variant="secondary" className="ml-2 capitalize">
                {question.difficulty}
              </Badge>
            )}
          </span>
        )}
      </div>
      <TabsContent value="problem" className="min-h-0 flex-1">
        <ScrollArea className="h-full">
          <div className="p-4">
            {question ? (
              <MarkdownContent content={question.promptMarkdown} />
            ) : (
              <p className="text-muted-foreground">The problem will appear here once the interviewer presents it.</p>
            )}
          </div>
        </ScrollArea>
      </TabsContent>
      <TabsContent value="code" className="min-h-0 flex-1 data-[state=inactive]:hidden" forceMount>
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel defaultSize="68%" minSize="30%">
            <Suspense fallback={<FullPageSpinner label="Loading editor…" />}>
              <CodeEditor
                value={code}
                language={language}
                languages={languages}
                onChange={readOnly ? () => {} : setCode}
                onLanguageChange={changeLanguage}
                onRun={sandboxEnabled ? onRun : undefined}
                running={run.isPending}
                runDisabled={readOnly}
                saveState={saveState}
              />
            </Suspense>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="32%" minSize="15%">
            <OutputPanel result={result} running={run.isPending} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </TabsContent>
    </Tabs>
  );
}
