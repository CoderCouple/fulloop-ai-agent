import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";

import { lightTheme, OctoCanvas, renderCanvasSvg, renderSourceSvg, svgToPng, useCanvasHistory, type CanvasDocument } from "@octonote/octodraw";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

import { diagramSource, EMPTY_DOC, hasContent } from "./summary";

const MAX_PX = 1600;

export interface WhiteboardExporter {
  isEmpty: () => boolean;
  /** Diagram-as-code / structure text for the model. */
  source: () => string;
  /** PNG of the whole board on white, at most 1600px wide. */
  image: () => Promise<Blob | null>;
}

const storageKey = (sessionId: string) => `whiteboard:${sessionId}`;

function loadDoc(sessionId: string): CanvasDocument {
  try {
    const raw = localStorage.getItem(storageKey(sessionId));
    if (raw) {
      const doc = JSON.parse(raw) as CanvasDocument;
      if (doc?.version === 1 && Array.isArray(doc.items)) return doc;
    }
  } catch {
    /* ignore */
  }
  return EMPTY_DOC;
}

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
  const scale = Math.min(2, MAX_PX / Math.max(width, 1));
  return svgToPng(svg, width, height, scale);
}

/**
 * OctoDraw canvas for system design rounds (the user's own library, open icons only).
 * No AI assistant or collaboration: the interviewer is the AI. Saved per session in localStorage.
 */
export default function Whiteboard({ sessionId, onReady, readOnly }: { sessionId: string; onReady: (exporter: WhiteboardExporter) => void; readOnly?: boolean }) {
  const { doc, change, undo, redo } = useCanvasHistory(() => loadDoc(sessionId));
  const { resolvedTheme } = useTheme();
  const docRef = useRef(doc);
  docRef.current = doc;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(sessionId), JSON.stringify(doc));
    } catch {
      /* storage full: keep working in memory */
    }
  }, [doc, sessionId]);

  useEffect(() => {
    onReady({
      isEmpty: () => !hasContent(docRef.current),
      source: () => diagramSource(docRef.current),
      image: () => exportBoardPng(docRef.current),
    });
  }, [onReady]);

  return (
    <div className="relative h-full min-h-0 bg-background" aria-label="System design whiteboard">
      <OctoCanvas
        doc={doc}
        onChange={change}
        onUndo={undo}
        onRedo={redo}
        iconSet="open"
        colorScheme={resolvedTheme === "dark" ? "dark" : "light"}
        readOnly={readOnly}
        style={{ height: "100%", width: "100%" }}
      />
    </div>
  );
}
