import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";

import { lightTheme, OctoCanvas, renderCanvasSvg, renderSourceSvg, svgToPng, useCanvasHistory, type CanvasDocument } from "@octonote/octodraw";
import { ChevronDown, Code2, LayoutTemplate, PenTool } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CodeBoard } from "./CodeBoard";
import { diagramSource, EMPTY_DOC, hasContent } from "./summary";
import { DIAGRAM_TEMPLATES, STARTER_SOURCE } from "./templates";

const MAX_PX = 1600;

export type WhiteboardMode = "code" | "canvas";

export interface WhiteboardExporter {
  isEmpty: () => boolean;
  /** Diagram-as-code / structure text for the model. */
  source: () => string;
  /** PNG of the diagram on white, at most 1600px wide. */
  image: () => Promise<Blob | null>;
  /** Which board is active (the share action follows it). */
  mode?: () => WhiteboardMode;
}

// Per-session storage keys (canvas doc keeps its original key so existing boards survive).
export const storageKeys = (sessionId: string) => ({
  canvas: `whiteboard:${sessionId}`,
  source: `whiteboard-source:${sessionId}`,
  mode: `whiteboard-mode:${sessionId}`,
});

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

function loadDoc(sessionId: string): CanvasDocument {
  try {
    const raw = read(storageKeys(sessionId).canvas);
    if (raw) {
      const doc = JSON.parse(raw) as CanvasDocument;
      if (doc?.version === 1 && Array.isArray(doc.items)) return doc;
    }
  } catch {
    /* ignore */
  }
  return EMPTY_DOC;
}

export function loadMode(sessionId: string): WhiteboardMode {
  return read(storageKeys(sessionId).mode) === "canvas" ? "canvas" : "code";
}

export function loadSource(sessionId: string): string {
  return read(storageKeys(sessionId).source) ?? STARTER_SOURCE;
}

const pngFromSvg = (svg: string, width: number, height: number) => svgToPng(svg, width, height, Math.min(2, MAX_PX / Math.max(width, 1)));

export async function exportBoardPng(doc: CanvasDocument): Promise<Blob | null> {
  if (!hasContent(doc)) return null;
  const figureSvgs = new Map<string, string>();
  for (const item of doc.items) {
    if (item.type !== "figure" || !item.source.trim()) continue;
    try {
      const out = await renderSourceSvg(item.source, { theme: lightTheme, iconSet: "open", placements: item.placements });
      figureSvgs.set(item.id, out.svg);
    } catch {
      /* a figure with invalid code is drawn as its placeholder */
    }
  }
  const { svg, width, height } = renderCanvasSvg(doc, { theme: lightTheme, iconSet: "open", figureSvgs, background: "#ffffff", padding: 24 });
  return pngFromSvg(svg, width, height);
}

/** PNG of a diagram-as-code source (white background, open icons). Null when empty or unparseable. */
export async function exportSourcePng(source: string): Promise<Blob | null> {
  if (!source.trim()) return null;
  try {
    const { svg, width, height } = await renderSourceSvg(source, { theme: lightTheme, iconSet: "open", padding: 24 });
    const onWhite = svg.replace(/<svg([^>]*)>/, '<svg$1><rect width="100%" height="100%" fill="#ffffff"/>');
    return pngFromSvg(onWhite, width, height);
  } catch {
    return null;
  }
}

/**
 * OctoDraw for system design rounds (the user's own library, open icons only):
 * - Code: diagram-as-code (DSL editor + live diagram), the default.
 * - Canvas: free-form OctoCanvas.
 * No AI assistant or collaboration: the interviewer is the AI. Everything is saved per session.
 */
export default function Whiteboard({ sessionId, onReady, readOnly }: { sessionId: string; onReady: (exporter: WhiteboardExporter) => void; readOnly?: boolean }) {
  const { resolvedTheme } = useTheme();
  const scheme = resolvedTheme === "dark" ? "dark" : "light";

  const [mode, setMode] = useState<WhiteboardMode>(() => loadMode(sessionId));
  const [source, setSource] = useState<string>(() => loadSource(sessionId));
  const { doc, change, undo, redo } = useCanvasHistory(() => loadDoc(sessionId));

  const live = useRef({ mode, source, doc });
  live.current = { mode, source, doc };

  const keys = storageKeys(sessionId);
  useEffect(() => write(keys.canvas, JSON.stringify(doc)), [doc, keys.canvas]);
  useEffect(() => write(keys.source, source), [source, keys.source]);
  useEffect(() => write(keys.mode, mode), [mode, keys.mode]);

  useEffect(() => {
    onReady({
      mode: () => live.current.mode,
      isEmpty: () => (live.current.mode === "code" ? !live.current.source.trim() : !hasContent(live.current.doc)),
      source: () => (live.current.mode === "code" ? live.current.source.trim() : diagramSource(live.current.doc)),
      image: () => (live.current.mode === "code" ? exportSourcePng(live.current.source) : exportBoardPng(live.current.doc)),
    });
  }, [onReady]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-background" aria-label="System design whiteboard">
      <div className="flex items-center gap-2 border-b px-2 py-1.5">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={mode}
          onValueChange={(v) => v && setMode(v as WhiteboardMode)}
          aria-label="Whiteboard mode"
        >
          <ToggleGroupItem value="code" aria-label="Diagram as code" className="gap-1.5 px-2.5">
            <Code2 className="size-3.5" aria-hidden /> Code
          </ToggleGroupItem>
          <ToggleGroupItem value="canvas" aria-label="Free-form canvas" className="gap-1.5 px-2.5">
            <PenTool className="size-3.5" aria-hidden /> Canvas
          </ToggleGroupItem>
        </ToggleGroup>
        {mode === "code" && !readOnly && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5">
                <LayoutTemplate className="size-3.5" aria-hidden /> Templates <ChevronDown className="size-3.5" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel>Start from a template</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {DIAGRAM_TEMPLATES.map((t) => (
                <DropdownMenuItem key={t.id} onSelect={() => setSource(t.source)} className="flex-col items-start gap-0.5">
                  <span className="font-medium">{t.label}</span>
                  <span className="text-xs text-muted-foreground">{t.description}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">
          {mode === "code" ? "Edit the code; the diagram updates live" : "Draw freely with shapes and arrows"}
        </span>
      </div>
      <div className="min-h-0 flex-1">
        {mode === "code" ? (
          <CodeBoard source={source} onSourceChange={setSource} scheme={scheme} readOnly={readOnly} />
        ) : (
          <OctoCanvas
            doc={doc}
            onChange={change}
            onUndo={undo}
            onRedo={redo}
            iconSet="open"
            colorScheme={scheme}
            readOnly={readOnly}
            style={{ height: "100%", width: "100%" }}
          />
        )}
      </div>
    </div>
  );
}
