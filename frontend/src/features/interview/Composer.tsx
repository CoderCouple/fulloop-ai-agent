import { Lightbulb, Loader2, Mic, MicOff, SendHorizontal, Shapes, SkipForward, Square, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import type { Attachment } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { imageAttachment } from "./attachments";
import { useVoice } from "./useVoice";
import { withDiagramSource } from "./whiteboard/summary";
import type { WhiteboardExporter } from "./whiteboard/Whiteboard";

export interface ComposerProps {
  disabled: boolean;
  streaming: boolean;
  onSend: (text: string, attachments?: Attachment[]) => void;
  onHint: () => void;
  onSkip: () => void;
  onStop: () => void;
  /** Text pushed into the composer from outside (e.g. the STAR builder); applied when `nonce` changes. */
  inject?: { text: string; nonce: number } | null;
  /** Whiteboard to share with the message (system design rounds). */
  diagram?: WhiteboardExporter | null;
}

export function Composer({ disabled, streaming, onSend, onHint, onSkip, onStop, inject, diagram }: ComposerProps) {
  const [text, setText] = useState("");
  const [shareDiagram, setShareDiagram] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const voice = useVoice({ onTranscript: setText });

  useEffect(() => {
    if (!inject?.nonce) return;
    setText(inject.text);
    ref.current?.focus();
  }, [inject?.nonce, inject?.text]);

  // Thumbnail preview of the diagram that will be sent.
  useEffect(() => {
    if (!shareDiagram || !diagram) {
      setPreview(null);
      return;
    }
    let alive = true;
    let url: string | null = null;
    void diagram.image().then((blob) => {
      if (!alive || !blob) return;
      url = URL.createObjectURL(blob);
      setPreview(url);
    });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [shareDiagram, diagram]);

  useEffect(() => {
    if (voice.error) toast.error(voice.error);
  }, [voice.error]);

  const canSend = !disabled && !streaming && !preparing && text.trim().length > 0;

  const send = async () => {
    if (!canSend) return;
    voice.stopListening();
    let content = text.trim();
    let attachments: Attachment[] | undefined;
    if (shareDiagram && diagram && !diagram.isEmpty()) {
      setPreparing(true);
      try {
        const blob = await diagram.image();
        if (blob) attachments = [await imageAttachment(blob)];
        content = withDiagramSource(content, diagram.source());
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Couldn't export the diagram");
        setPreparing(false);
        return;
      }
      setPreparing(false);
    }
    onSend(content, attachments);
    setText("");
    setShareDiagram(false);
    ref.current?.focus();
  };

  return (
    <div className="border-t bg-card p-3">
      <div className="mx-auto max-w-3xl space-y-2">
        {shareDiagram && (
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-2 text-xs text-muted-foreground">
            {preview ? <img src={preview} alt="Diagram preview" className="h-12 w-20 rounded border bg-white object-contain" /> : <Shapes className="size-4 text-brand" />}
            <span className="flex-1">{diagram?.isEmpty() ? "The whiteboard is empty." : "Your whiteboard will be sent with this message (image + diagram source)."}</span>
            <Button variant="ghost" size="icon-sm" onClick={() => setShareDiagram(false)} aria-label="Don't share the diagram">
              <X />
            </Button>
          </div>
        )}
        <Textarea
          ref={ref}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            voice.stopSpeaking();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void send();
            } else if (e.key === "Escape" && streaming) {
              e.preventDefault();
              onStop();
            } else if (e.altKey && e.key.toLowerCase() === "h" && !streaming && !disabled) {
              e.preventDefault();
              onHint();
            }
          }}
          placeholder={disabled ? "The interview is not accepting answers right now." : voice.listening ? "Listening…" : voice.transcribing ? "Transcribing…" : "Type your answer… (Markdown and code blocks are supported)"}
          disabled={disabled}
          rows={3}
          className="max-h-64 resize-none"
          aria-label="Your answer"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button type="button" variant="outline" size="sm" onClick={onHint} disabled={disabled || streaming}>
                <Lightbulb /> Hint
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Ask for a hint <Kbd>Alt</Kbd> <Kbd>H</Kbd>
            </TooltipContent>
          </Tooltip>
          <Button type="button" variant="ghost" size="sm" onClick={onSkip} disabled={disabled || streaming}>
            <SkipForward /> Skip
          </Button>
          {voice.enabled && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant="outline"
                  pressed={voice.listening}
                  onPressedChange={(on) => (on ? voice.startListening(text) : voice.stopListening())}
                  disabled={disabled || streaming || voice.transcribing}
                  aria-label={voice.listening ? "Stop dictation" : "Dictate your answer"}
                  className={voice.listening ? "border-brand text-brand" : undefined}
                >
                  {voice.transcribing ? <Loader2 className="animate-spin" /> : voice.listening ? <MicOff /> : <Mic />}
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>{voice.canListen ? (voice.listening ? "Stop dictation" : voice.local ? "Dictate (stops after a pause; transcribed on this machine)" : voice.elevenlabs ? "Dictate (stops after a pause; voice is processed by ElevenLabs)" : "Dictate (stops after a pause)") : "Voice input isn't supported in this browser"}</TooltipContent>
            </Tooltip>
          )}
          {diagram && (
            <Toggle size="sm" variant="outline" pressed={shareDiagram} onPressedChange={setShareDiagram} disabled={disabled || streaming} aria-label="Share diagram">
              <Shapes /> <span className="hidden sm:inline">Share diagram</span>
            </Toggle>
          )}
          <span className="ml-auto hidden text-xs text-muted-foreground lg:inline">
            <Kbd>⌘</Kbd> <Kbd>Enter</Kbd> to send
          </span>
          {streaming ? (
            <Button type="button" variant="secondary" size="sm" onClick={onStop}>
              <Square /> Stop
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={() => void send()} disabled={!canSend}>
              {preparing ? <Loader2 className="animate-spin" /> : <SendHorizontal />} Send
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
