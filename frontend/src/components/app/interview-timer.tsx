import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Counts down from the server baseline (elapsedS at fetch time); amber in the last 5 minutes. */
export function InterviewTimer({
  elapsedS,
  limitS,
  running,
  className,
}: {
  elapsedS: number;
  limitS: number;
  running: boolean;
  className?: string;
}) {
  const [now, setNow] = useState(Date.now());
  const [anchor, setAnchor] = useState(() => ({ at: Date.now(), elapsed: elapsedS }));

  useEffect(() => setAnchor({ at: Date.now(), elapsed: elapsedS }), [elapsedS]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);

  const elapsed = anchor.elapsed + (running ? Math.max(0, (now - anchor.at) / 1000) : 0);
  const remaining = limitS - elapsed;
  const warn = remaining <= 300;
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 tabular-nums", warn && "border-warning text-warning", remaining <= 0 && "border-destructive text-destructive", className)}
      aria-label={`${formatDuration(Math.max(0, remaining))} remaining`}
    >
      <Clock aria-hidden />
      {remaining > 0 ? formatDuration(remaining) : `+${formatDuration(-remaining)}`}
    </Badge>
  );
}
