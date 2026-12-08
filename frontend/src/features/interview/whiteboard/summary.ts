import type { CanvasDocument, CanvasItem } from "@octonote/octodraw";

/** Empty board. */
export const EMPTY_DOC: CanvasDocument = { version: 1, items: [] };

const label = (i: CanvasItem): string | undefined =>
  "text" in i && typeof i.text === "string" && i.text.trim() ? i.text.trim() : undefined;

/**
 * Text the model can read exactly: the diagram-as-code source of every figure, or (for free-form
 * boards) a compact JSON of labelled items and their connections.
 */
export function diagramSource(doc: CanvasDocument): string {
  const figures = doc.items.filter((i): i is Extract<CanvasItem, { type: "figure" }> => i.type === "figure" && !!i.source.trim());
  if (figures.length) return figures.map((f) => f.source.trim()).join("\n\n");
  const byId = new Map(doc.items.map((i) => [i.id, i]));
  const nodes = doc.items
    .filter((i) => i.type !== "line" && label(i))
    .map((i) => ({ id: i.id, type: i.type, label: label(i) }));
  const edges = doc.items
    .filter((i): i is Extract<CanvasItem, { type: "line" }> => i.type === "line")
    .map((l) => {
      const from = l.start.item ? label(byId.get(l.start.item) ?? ({} as CanvasItem)) : undefined;
      const to = l.end.item ? label(byId.get(l.end.item) ?? ({} as CanvasItem)) : undefined;
      return { from: from ?? null, to: to ?? null, label: l.text ?? null };
    })
    .filter((e) => e.from || e.to);
  if (!nodes.length && !edges.length) return "";
  return JSON.stringify({ nodes: nodes.map(({ type, label }) => ({ type, label })), connections: edges }, null, 1);
}

/** Appends the diagram's text to a chat message as a fenced ```octodraw block. */
export function withDiagramSource(message: string, source: string): string {
  if (!source.trim()) return message;
  return `${message.trim()}\n\n\`\`\`octodraw\n${source.trim()}\n\`\`\``;
}

export function hasContent(doc: CanvasDocument): boolean {
  return doc.items.length > 0;
}
