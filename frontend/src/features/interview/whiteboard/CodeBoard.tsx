import "@/lib/monaco";

import Editor, { type OnMount } from "@monaco-editor/react";
import { OctoDiagram, validateDiagram, type Diagnostic } from "@octonote/octodraw";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { FullPageSpinner } from "@/components/app/full-page-spinner";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/use-mobile";
import { monaco, OCTODRAW_LANGUAGE, OCTODRAW_THEME, registerOctodrawLanguage } from "@/lib/octodraw-monaco";

const PARSE_DEBOUNCE_MS = 300;

/** Parse problems worth showing (an empty board is not an error). */
export function diagnosticsFor(source: string): Diagnostic[] {
  if (!source.trim()) return [];
  try {
    return validateDiagram(source).diagnostics.filter((d) => d.message !== "The diagram is empty");
  } catch (e) {
    return [{ severity: "error", message: e instanceof Error ? e.message : "Could not parse the diagram", line: 1, column: 1, endColumn: 2 }];
  }
}

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/** Keeps a renderer crash in the diagram from taking down the interview page. */
class DiagramBoundary extends Component<{ resetKey: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }
  render() {
    return this.state.failed ? (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">The diagram couldn't be drawn. Check the code on the left.</div>
    ) : (
      this.props.children
    );
  }
}

interface CodeBoardProps {
  source: string;
  onSourceChange: (next: string) => void;
  scheme: "light" | "dark";
  readOnly?: boolean;
}

/** OctoDraw diagram-as-code: Monaco editor (DSL) on the left, the live diagram on the right. */
export function CodeBoard({ source, onSourceChange, scheme, readOnly }: CodeBoardProps) {
  const isMobile = useIsMobile();
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const debounced = useDebounced(source, PARSE_DEBOUNCE_MS);
  const diagnostics = useMemo(() => diagnosticsFor(debounced), [debounced]);
  const errors = diagnostics.filter((d) => d.severity === "error");

  // Draw the last source that parsed, so a half-typed line doesn't blank the diagram.
  const [rendered, setRendered] = useState(source);
  useEffect(() => {
    if (!errors.length) setRendered(debounced);
  }, [debounced, errors.length]);

  useEffect(() => {
    const model = editorRef.current?.getModel();
    if (!model) return;
    monaco.editor.setModelMarkers(
      model,
      "octodraw",
      diagnostics.map((d) => ({
        severity: d.severity === "error" ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
        message: d.message,
        startLineNumber: d.line,
        startColumn: d.column,
        endLineNumber: d.line,
        endColumn: d.endColumn,
      })),
    );
  }, [diagnostics]);

  const editor = (
    <div className="flex h-full min-h-0 flex-col" aria-label="Diagram code">
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language={OCTODRAW_LANGUAGE}
          theme={scheme === "dark" ? OCTODRAW_THEME.dark : OCTODRAW_THEME.light}
          value={source}
          beforeMount={() => registerOctodrawLanguage()}
          onMount={(instance) => {
            editorRef.current = instance;
          }}
          onChange={(v) => onSourceChange(v ?? "")}
          loading={<FullPageSpinner label="Loading editor…" />}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 13,
            lineHeight: 20,
            fontFamily: '"JetBrains Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace',
            scrollBeyondLastLine: false,
            renderLineHighlight: "line",
            padding: { top: 12 },
            tabSize: 2,
            automaticLayout: true,
            ariaLabel: "OctoDraw diagram code editor",
          }}
        />
      </div>
      <div className="flex items-center gap-3 border-t px-3 py-1.5 text-xs" role="status" aria-live="polite">
        {errors.length > 0 ? (
          <span className="flex items-center gap-1.5 text-destructive">
            <AlertCircle className="size-3.5" aria-hidden /> {errors.length} error{errors.length > 1 ? "s" : ""}: {errors[0]?.message} (line {errors[0]?.line})
          </span>
        ) : diagnostics.length > 0 ? (
          <span className="text-amber-600 dark:text-amber-400">
            {diagnostics.length} warning{diagnostics.length > 1 ? "s" : ""}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden /> No problems
          </span>
        )}
      </div>
    </div>
  );

  const diagram = (
    <div className="relative h-full min-h-0 bg-background" aria-label="Live diagram">
      <DiagramBoundary resetKey={rendered}>
        {rendered.trim() ? (
          <OctoDiagram
            source={rendered}
            iconSet="open"
            colorScheme={scheme}
            exportMenu={false}
            onSourceChange={readOnly ? undefined : (next) => onSourceChange(next)}
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">Write some diagram code to see it here.</div>
        )}
      </DiagramBoundary>
    </div>
  );

  if (isMobile) {
    return (
      <Tabs defaultValue="code" className="flex h-full min-h-0 flex-col gap-0">
        <TabsList className="m-2 self-start">
          <TabsTrigger value="code">Code</TabsTrigger>
          <TabsTrigger value="diagram">Diagram</TabsTrigger>
        </TabsList>
        <TabsContent value="code" className="min-h-0 flex-1">
          {editor}
        </TabsContent>
        <TabsContent value="diagram" className="min-h-0 flex-1">
          {diagram}
        </TabsContent>
      </Tabs>
    );
  }

  return (
    <ResizablePanelGroup orientation="horizontal" className="h-full min-h-0">
      <ResizablePanel id="dsl" defaultSize="42%" minSize="25%">
        {editor}
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel id="diagram" defaultSize="58%" minSize="25%">
        {diagram}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
