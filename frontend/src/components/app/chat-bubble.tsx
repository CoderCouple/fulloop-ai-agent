import type * as React from "react";
import { Lightbulb, SkipForward } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { TypeIcon, type PersonaKey } from "./brand";
import { MarkdownContent } from "./markdown";
import { TypingIndicator } from "./typing-indicator";

export type ChatRole = "interviewer" | "candidate" | "system";

export interface ChatBubbleProps {
  role: ChatRole;
  content: string;
  timestamp?: string;
  streaming?: boolean;
  userInitial?: string;
  /** Interviewer for the interview type; its icon is the avatar. */
  interviewer?: PersonaKey;
  /** Extra content under the bubble (e.g. an attachment thumbnail). */
  footer?: React.ReactNode;
  className?: string;
}

/** Candidate hint/skip actions arrive as bracketed notes; render them as chips. */
export function systemChipFor(content: string): { icon: "hint" | "skip"; label: string } | null {
  const t = content.trim();
  if (/^\[Candidate requests a hint\]$/i.test(t)) return { icon: "hint", label: "Requested a hint" };
  if (/^\[Candidate skips this question\]$/i.test(t)) return { icon: "skip", label: "Skipped this question" };
  return null;
}

export function ChatBubble({ role, content, timestamp, streaming, userInitial = "Y", interviewer = "chip", footer, className }: ChatBubbleProps) {
  const chip = role !== "interviewer" ? systemChipFor(content) : null;
  if (role === "system" || chip) {
    const c = chip ?? { icon: "hint" as const, label: content };
    return (
      <div className={cn("flex justify-center", className)}>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
          {c.icon === "hint" ? <Lightbulb className="size-3.5" /> : <SkipForward className="size-3.5" />}
          {c.label}
        </span>
      </div>
    );
  }
  const isInterviewer = role === "interviewer";
  return (
    <div className={cn("flex gap-3", !isInterviewer && "flex-row-reverse", className)}>
      {isInterviewer ? (
        <TypeIcon type={interviewer} className="mt-0.5 size-8" />
      ) : (
        <Avatar className="mt-0.5 size-8 shrink-0 bg-accent">
          <AvatarFallback className="bg-primary text-primary-foreground">{userInitial}</AvatarFallback>
        </Avatar>
      )}
      <div className={cn("min-w-0 max-w-[85%] space-y-1", !isInterviewer && "items-end text-right")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-left text-body",
            isInterviewer ? "rounded-tl-sm bg-card shadow-xs border" : "rounded-tr-sm bg-primary text-primary-foreground",
          )}
        >
          {content ? <MarkdownContent content={content} /> : null}
          {streaming && !content && <TypingIndicator />}
        </div>
        {footer && <div className={cn("flex", !isInterviewer && "justify-end")}>{footer}</div>}
        {timestamp && <time className="block px-1 text-xs text-muted-foreground">{timestamp}</time>}
      </div>
    </div>
  );
}
