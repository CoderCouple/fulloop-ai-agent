import { Check, Circle, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { composeStar, EMPTY_STAR, STAR_PARTS, starCompleteness, type StarFields } from "./star";

const MAX = 1200;
const key = (sessionId: string) => `star-draft:${sessionId}`;

function loadDraft(sessionId: string): StarFields {
  try {
    const raw = localStorage.getItem(key(sessionId));
    if (raw) return { ...EMPTY_STAR, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return EMPTY_STAR;
}

/**
 * STAR answer builder for Resume & JD rounds: four fields that compose into a Markdown answer in the
 * chat composer. The draft is kept per session; it clears after the composed answer is sent.
 */
export function StarBuilder({
  sessionId,
  onCompose,
  resetSignal,
  disabled,
}: {
  sessionId: string;
  onCompose: (markdown: string) => void;
  resetSignal: number;
  disabled?: boolean;
}) {
  const [fields, setFields] = useState<StarFields>(() => loadDraft(sessionId));
  const done = starCompleteness(fields);
  const filled = Object.values(done).filter(Boolean).length;

  useEffect(() => {
    try {
      localStorage.setItem(key(sessionId), JSON.stringify(fields));
    } catch {
      /* ignore */
    }
  }, [fields, sessionId]);

  useEffect(() => {
    if (resetSignal > 0) setFields(EMPTY_STAR);
  }, [resetSignal]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-muted/30">
      <ScrollArea className="min-h-0 flex-1">
        <div className="p-4">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle>STAR answer builder</CardTitle>
              <CardDescription>Structure your answer: Situation, Task, Action, Result. Then compose it into the chat.</CardDescription>
              <div className="flex flex-wrap items-center gap-1.5 pt-1" aria-label="STAR checklist">
                {STAR_PARTS.map((p) => (
                  <Badge
                    key={p.key}
                    variant={done[p.key] ? "default" : "outline"}
                    className={cn("gap-1", done[p.key] ? "bg-brand text-brand-foreground" : "text-muted-foreground")}
                  >
                    {done[p.key] ? <Check className="size-3" /> : <Circle className="size-3" />}
                    {p.label}
                  </Badge>
                ))}
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="space-y-5">
              {STAR_PARTS.map((p) => (
                <div key={p.key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <Label htmlFor={`star-${p.key}`} className="text-sm font-semibold">
                      <span className="mr-1.5 inline-flex size-5 items-center justify-center rounded-full bg-brand-soft text-xs text-brand">{p.letter}</span>
                      {p.label}
                    </Label>
                    <span className={cn("text-xs tabular-nums text-muted-foreground", fields[p.key].length > MAX * 0.9 && "text-warning")}>
                      {fields[p.key].length}/{MAX}
                    </span>
                  </div>
                  <p id={`star-${p.key}-hint`} className="text-xs text-muted-foreground">
                    {p.hint}
                  </p>
                  <Textarea
                    id={`star-${p.key}`}
                    aria-describedby={`star-${p.key}-hint`}
                    value={fields[p.key]}
                    maxLength={MAX}
                    rows={p.key === "action" ? 5 : 3}
                    disabled={disabled}
                    onChange={(e) => setFields((f) => ({ ...f, [p.key]: e.target.value }))}
                    className="resize-y"
                  />
                </div>
              ))}
            </CardContent>
            <CardFooter className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{filled}/4 parts filled</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setFields(EMPTY_STAR)} disabled={disabled || filled === 0}>
                  Clear
                </Button>
                <Button size="sm" onClick={() => onCompose(composeStar(fields))} disabled={disabled || filled === 0}>
                  <Wand2 /> Compose answer
                </Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
}
