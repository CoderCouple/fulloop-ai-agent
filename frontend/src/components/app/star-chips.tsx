import type { StarCoverage } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const PARTS = [
  { key: "situation", letter: "S", label: "Situation" },
  { key: "task", letter: "T", label: "Task" },
  { key: "action", letter: "A", label: "Action" },
  { key: "result", letter: "R", label: "Result" },
] as const;

/** S/T/A/R coverage chips: brand-filled when covered, muted when missing. */
export function StarChips({ star, className, showNote = true }: { star: StarCoverage; className?: string; showNote?: boolean }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center gap-1.5" role="list" aria-label="STAR coverage">
        {PARTS.map((p) => {
          const covered = star[p.key];
          return (
            <Tooltip key={p.key}>
              <TooltipTrigger asChild>
                <Badge
                  role="listitem"
                  variant={covered ? "default" : "outline"}
                  className={cn("size-7 justify-center rounded-full p-0 font-semibold", covered ? "bg-brand text-brand-foreground" : "text-muted-foreground")}
                  aria-label={`${p.label}: ${covered ? "covered" : "missing"}`}
                >
                  {p.letter}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                {p.label}: {covered ? "covered" : "missing"}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      {showNote && star.note && <p className="text-sm text-muted-foreground">{star.note}</p>}
    </div>
  );
}
