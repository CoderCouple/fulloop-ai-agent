import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { scoreBucket } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ScorePill } from "./score-pill";

export interface DimensionBarProps {
  name: string;
  score: number;
  feedback?: string;
  evidence?: string[];
  className?: string;
}

/** Humanize camelCase rubric names: "problemSolving" → "Problem solving". */
const SPECIAL_LABELS: Record<string, string> = { starStructure: "STAR structure" };

export function humanize(name: string): string {
  if (SPECIAL_LABELS[name]) return SPECIAL_LABELS[name];
  const s = name.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function DimensionBar({ name, score, feedback, evidence = [], className }: DimensionBarProps) {
  const [open, setOpen] = useState(false);
  const expandable = !!feedback || evidence.length > 0;
  return (
    <Collapsible open={open} onOpenChange={setOpen} className={cn("rounded-lg border bg-card p-3", className)}>
      <div className="flex items-center gap-3">
        <span className="w-40 shrink-0 text-sm font-medium sm:w-52">{humanize(name)}</span>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{ width: `${Math.min(100, score * 10)}%`, background: `var(--score-${scoreBucket(score)})` }}
          />
        </div>
        <ScorePill score={score} size="sm" />
        {expandable && (
          <CollapsibleTrigger
            className="rounded-md p-1 text-muted-foreground hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
            aria-label={`${open ? "Hide" : "Show"} details for ${humanize(name)}`}
          >
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          </CollapsibleTrigger>
        )}
      </div>
      {expandable && (
        <CollapsibleContent className="pt-3 text-body-sm text-muted-foreground">
          {feedback && <p>{feedback}</p>}
          {evidence.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {evidence.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}
