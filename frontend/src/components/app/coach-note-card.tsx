import { CheckCircle2, CircleAlert, Sparkles } from "lucide-react";
import type { CoachNote } from "@/api/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ScorePill } from "./score-pill";
import { StarChips } from "./star-chips";

export function CoachNoteCard({ note, title, className }: { note: CoachNote; title?: string; className?: string }) {
  return (
    <Card className={cn("gap-3 py-4", className)}>
      <CardHeader className="flex flex-row items-center justify-between px-4">
        <CardTitle className="text-sm">{title ?? `Feedback · ${note.questionId}`}</CardTitle>
        <ScorePill score={note.score} size="sm" />
      </CardHeader>
      <CardContent className="space-y-3 px-4 text-body-sm">
        {note.star && <StarChips star={note.star} />}
        {note.covered.length > 0 && (
          <ul className="space-y-1">
            {note.covered.map((c, i) => (
              <li key={i} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Covered" />
                {c}
              </li>
            ))}
          </ul>
        )}
        {note.gaps.length > 0 && (
          <ul className="space-y-1">
            {note.gaps.map((g, i) => (
              <li key={i} className="flex gap-2">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-label="Gap" />
                {g}
              </li>
            ))}
          </ul>
        )}
        {note.tip && (
          <p className="flex gap-2 rounded-md bg-accent/60 p-2 text-accent-foreground">
            <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
            {note.tip}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
