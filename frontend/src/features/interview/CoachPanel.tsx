import { GraduationCap } from "lucide-react";
import type { CoachNote, PublicQuestion } from "@/api/types";
import { coachPersona } from "@/components/app/brand";
import { CoachNoteCard } from "@/components/app/coach-note-card";
import { ScrollArea } from "@/components/ui/scroll-area";

export function CoachPanel({ notes, question }: { notes: CoachNote[]; question: PublicQuestion | null }) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="flex items-center gap-2 border-b bg-card px-4 py-3">
        <GraduationCap className="size-4 text-brand" aria-hidden />
        <h2 className="text-sm font-semibold">Live coaching</h2>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-3 p-4" aria-live="polite">
          {notes.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-body-sm text-muted-foreground">
              <img src={coachPersona.src} alt={coachPersona.name} className="size-16 rounded-full object-cover" />
              Answer a question and feedback will appear here.
            </div>
          ) : (
            [...notes].reverse().map((n, i) => (
              <CoachNoteCard key={`${n.questionId}-${notes.length - i}`} note={n} title={question && n.questionId === question.id ? question.title : undefined} />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
