import { Check } from "lucide-react";
import type { CodingPhase } from "@/api/types";
import { cn } from "@/lib/utils";

// Coding interview phases (from preptor-react-frontend's interviewer flow).
export const PHASES: { id: CodingPhase; label: string }[] = [
  { id: "questioning", label: "Question" },
  { id: "solving", label: "Approach" },
  { id: "coding", label: "Code" },
  { id: "debugging", label: "Debug" },
  { id: "evaluating", label: "Wrap-up" },
];

export function PhaseStepper({ phase, className }: { phase: CodingPhase | null | undefined; className?: string }) {
  const current = phase ? PHASES.findIndex((p) => p.id === phase) : -1;
  const active = phase === "solution" ? PHASES.length : current;
  return (
    <ol className={cn("flex items-center gap-1", className)} aria-label="Interview phase">
      {PHASES.map((p, i) => {
        const done = i < active;
        const isCurrent = i === active;
        return (
          <li key={p.id} className="flex items-center gap-1" aria-current={isCurrent ? "step" : undefined}>
            <span
              className={cn(
                "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                done && "bg-success/15 text-success",
                isCurrent && "bg-brand text-brand-foreground",
                !done && !isCurrent && "bg-muted text-muted-foreground",
              )}
            >
              {done && <Check className="size-3" aria-hidden />}
              {p.label}
            </span>
            {i < PHASES.length - 1 && <span className="h-px w-2 bg-border" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
