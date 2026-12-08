import { ChevronRight, Shapes } from "lucide-react";
import { useEffect, useState } from "react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CodeBlock } from "./code-block";

/** Renders a ```octodraw block as a diagram (OctoDraw, open icons) with its source behind a toggle. */
export function OctodrawBlock({ source }: { source: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const looksLikeJson = source.trim().startsWith("{");
    if (looksLikeJson) return; // free-form board summary: show as source only
    void import("@octonote/octodraw")
      .then(({ renderSourceSvg, lightTheme }) => renderSourceSvg(source, { theme: lightTheme, iconSet: "open" }))
      .then((out) => alive && setSvg(out.svg))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [source]);

  return (
    <Collapsible className="my-2 overflow-hidden rounded-lg border bg-card" defaultOpen={!svg && failed}>
      {svg && (
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
          alt="Shared diagram"
          className="max-h-80 w-full bg-white object-contain p-2"
        />
      )}
      <CollapsibleTrigger className="group flex w-full items-center gap-2 border-t px-3 py-2 text-left text-xs text-muted-foreground hover:bg-muted/50 first:border-t-0">
        <Shapes className="size-3.5 text-brand" aria-hidden />
        Diagram · show source
        <ChevronRight className="ml-auto size-3.5 transition-transform group-data-[state=open]:rotate-90" aria-hidden />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <CodeBlock code={source} language="octodraw" className="m-0 rounded-none border-0" />
      </CollapsibleContent>
    </Collapsible>
  );
}
