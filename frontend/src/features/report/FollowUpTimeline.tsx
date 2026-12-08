import { CornerDownRight } from "lucide-react";

import type { FollowUp } from "@/api/types";
import { Separator } from "@/components/ui/separator";

/** Follow-up questions under a main question: what was asked, a summary of the answer, and the assessment. */
export function FollowUpTimeline({ items }: { items: FollowUp[] }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">Follow-ups</p>
      <ol className="relative space-y-4 border-l pl-5" aria-label="Follow-up questions">
        {items.map((f, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-[27px] top-0.5 flex size-3 items-center justify-center rounded-full border-2 border-background bg-brand" aria-hidden />
            <p className="flex items-start gap-1.5 font-medium">
              <CornerDownRight className="mt-1 size-3.5 shrink-0 text-brand" aria-hidden />
              {f.question}
            </p>
            <div className="mt-2 grid gap-3 rounded-md bg-muted/60 p-3 text-sm md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your answer</p>
                <p className="mt-1">{f.answerSummary}</p>
              </div>
              <Separator className="md:hidden" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Assessment</p>
                <p className="mt-1 text-muted-foreground">{f.assessment}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
