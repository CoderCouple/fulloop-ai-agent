import { Terminal } from "lucide-react";
import type { RunResult } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function OutputPanel({ result, running, className }: { result: RunResult | null; running?: boolean; className?: string }) {
  const ok = result && !result.timedOut && !result.compileError && result.exitCode === 0;
  return (
    <div className={cn("flex h-full min-h-0 flex-col bg-card", className)}>
      <Tabs defaultValue="stdout" className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="flex items-center gap-2 border-b px-3 py-1.5">
          <Terminal className="size-4 text-muted-foreground" aria-hidden />
          <TabsList className="h-8">
            <TabsTrigger value="stdout">Output</TabsTrigger>
            <TabsTrigger value="stderr">Errors</TabsTrigger>
          </TabsList>
          <div className="ml-auto flex items-center gap-2 text-xs" aria-live="polite">
            {running && <span className="text-muted-foreground">Running…</span>}
            {result && !running && (
              <>
                {result.timedOut ? (
                  <Badge variant="destructive">Timed out</Badge>
                ) : result.compileError ? (
                  <Badge variant="destructive">Compile error</Badge>
                ) : (
                  <Badge className={ok ? "bg-success text-white" : ""} variant={ok ? "default" : "destructive"}>
                    Exit {result.exitCode ?? "—"}
                  </Badge>
                )}
                <span className="tabular-nums text-muted-foreground">{result.timeMs} ms</span>
              </>
            )}
          </div>
        </div>
        <TabsContent value="stdout" className="min-h-0 flex-1">
          <ScrollArea className="h-full">
            <pre className="whitespace-pre-wrap p-3 font-mono text-[13px] leading-5">
              {result ? result.stdout || <span className="text-muted-foreground">(no output)</span> : (
                <span className="text-muted-foreground">Run your code to see output here.</span>
              )}
            </pre>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="stderr" className="min-h-0 flex-1">
          <ScrollArea className="h-full">
            <pre className="whitespace-pre-wrap p-3 font-mono text-[13px] leading-5 text-destructive">
              {result?.compileError || result?.stderr || <span className="text-muted-foreground">(no errors)</span>}
            </pre>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
