import type { SessionStatus, SessionSummary, Verdict } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { VERDICT_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS: Record<SessionStatus, { label: string; className: string }> = {
  preparing: { label: "Preparing", className: "bg-info/15 text-info" },
  in_progress: { label: "In progress", className: "bg-warning/15 text-warning" },
  wrapping_up: { label: "Wrapping up", className: "bg-warning/15 text-warning" },
  grading: { label: "Grading", className: "bg-info/15 text-info" },
  completed: { label: "Completed", className: "bg-success/15 text-success" },
  failed: { label: "Failed", className: "bg-destructive/15 text-destructive" },
};

export function StatusBadge({ status }: { status: SessionStatus }) {
  const s = STATUS[status];
  return (
    <Badge variant="secondary" className={cn("border-0", s.className)}>
      {s.label}
    </Badge>
  );
}

const VERDICT_CLASS: Record<Verdict, string> = {
  strong_hire: "bg-score-5 text-white",
  hire: "bg-score-4 text-white",
  lean_hire: "bg-score-3 text-white",
  lean_no_hire: "bg-score-2 text-white",
  no_hire: "bg-score-1 text-white",
};

export function VerdictBadge({ verdict, className }: { verdict: Verdict; className?: string }) {
  return <Badge className={cn("border-0", VERDICT_CLASS[verdict], className)}>{VERDICT_LABEL[verdict]}</Badge>;
}

/** Where a session row should link: unfinished → interview, finished → report. */
export function sessionHref(s: Pick<SessionSummary, "id" | "status">): string {
  return s.status === "completed" ? `/app/report/${s.id}` : `/app/interview/${s.id}`;
}

export const isActive = (s: SessionSummary) => ["preparing", "in_progress", "wrapping_up", "grading"].includes(s.status);
