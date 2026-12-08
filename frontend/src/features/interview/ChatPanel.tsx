import { Loader2, Wrench } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/api/types";
import { interviewerFor } from "@/components/app/brand";
import { AttachmentThumb } from "@/components/app/attachment-thumb";
import { ChatBubble } from "@/components/app/chat-bubble";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/features/auth/AuthProvider";
import type { StreamState } from "./useInterviewStream";

const time = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export function ChatPanel({ sessionId, messages, stream, interviewType }: { sessionId: string; messages: ChatMessage[]; stream: StreamState; interviewType: string }) {
  const persona = interviewerFor(interviewType);
  const { user } = useAuth();
  const initial = (user?.email ?? "Y").charAt(0).toUpperCase();
  const endRef = useRef<HTMLDivElement>(null);
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, stream.liveText, stream.pendingUser, stream.statusLine, stream.activity.length]);

  const streaming = stream.status === "streaming";
  return (
    <ScrollArea className="h-full">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 p-4" role="log" aria-label="Interview transcript">
        {messages.map((m) => (
          <ChatBubble
            key={m.id}
            role={m.role === "assistant" ? "interviewer" : "candidate"}
            avatarSrc={persona.src}
            avatarAlt={persona.name}
            content={m.content}
            timestamp={time(m.createdAt)}
            userInitial={initial}
            footer={m.hasAttachment ? <AttachmentThumb sessionId={sessionId} messageId={m.id} /> : undefined}
          />
        ))}
        {stream.pendingUser && <ChatBubble role="candidate" content={stream.pendingUser} userInitial={initial} />}
        {streaming && stream.kind === "turn" && (stream.liveText || !stream.statusLine) && (
          <ChatBubble role="interviewer" content={stream.liveText} streaming avatarSrc={persona.src} avatarAlt={persona.name} />
        )}
        {streaming && stream.statusLine && (
          <p className="flex items-center justify-center gap-2 text-body-sm text-muted-foreground" role="status">
            <Loader2 className="size-4 animate-spin text-brand" aria-hidden /> {stream.statusLine}
          </p>
        )}
        {stream.activity.length > 0 && streaming && (
          <ul className="space-y-1 text-center text-xs text-muted-foreground" aria-label="Interviewer activity">
            {stream.activity.map((a, i) => (
              <li key={i} className="inline-flex w-full items-center justify-center gap-1.5">
                <Wrench className="size-3" aria-hidden /> {a}
              </li>
            ))}
          </ul>
        )}
        <div ref={endRef} />
      </div>
      {/* Announce completed interviewer messages once, not per token. */}
      <div className="sr-only" aria-live="polite">
        {!streaming && lastAssistant ? lastAssistant.content : ""}
      </div>
    </ScrollArea>
  );
}
