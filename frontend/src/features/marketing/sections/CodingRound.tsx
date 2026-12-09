import { Loader2, Mic, Play, Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { personas } from "@/components/app/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Bubble, Bullets, Section, SectionTitle, VideoDialog } from "./common";
import { highlight } from "./Hero";

const CODE: Record<string, { file: string; code: string }> = {
  python: {
    file: "solution.py",
    code: `import heapq

def min_rooms(meetings):
    meetings.sort()
    ends = []
    for start, end in meetings:
        if ends and ends[0] <= start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)`,
  },
  java: {
    file: "Main.java",
    code: `int minRooms(int[][] meetings) {
    Arrays.sort(meetings, (a, b) -> a[0] - b[0]);
    PriorityQueue<Integer> ends = new PriorityQueue<>();
    for (int[] m : meetings) {
        if (!ends.isEmpty() && ends.peek() <= m[0])
            ends.poll();
        ends.add(m[1]);
    }
    return ends.size();
}`,
  },
  javascript: {
    file: "solution.js",
    code: `function minRooms(meetings) {
  const starts = meetings.map((m) => m[0]).sort((a, b) => a - b);
  const ends = meetings.map((m) => m[1]).sort((a, b) => a - b);
  let rooms = 0, j = 0;
  for (const s of starts) {
    if (s < ends[j]) rooms++;
    else j++;
  }
  return rooms;
}`,
  },
};

const OUTPUT = ["PASS  [[0,30],[5,10],[15,20]] → 2", "PASS  [[10,15],[20,30],[5,10],[0,5]] → 1", "PASS  [[1,5],[2,6],[3,7],[8,10],[15,20]] → 3"];
const PHASES = ["Questioning", "Solving", "Coding", "Debugging", "Evaluating"] as const;
const PHASE_TEXT: Record<(typeof PHASES)[number], string> = {
  Questioning: "Chip presents the problem with examples and answers your clarifying questions.",
  Solving: "You explain your approach and its complexity. Chip probes, and asks you to optimize if it's suboptimal.",
  Coding: "You write the code in the editor. Chip stays quiet unless you ask.",
  Debugging: "Chip reads and runs your code, then points at failing cases with questions, not answers.",
  Evaluating: "Final complexity check, edge cases and wrap-up. Your scorecard follows.",
};

export function CodingRound() {
  const [lang, setLang] = useState("python");
  const [phase, setPhase] = useState(2);
  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    timers.current.forEach(clearTimeout);
    setLines([]);
    setRunning(true);
    OUTPUT.forEach((l, i) => timers.current.push(window.setTimeout(() => setLines((x) => [...x, l]), 350 * (i + 1))));
    timers.current.push(window.setTimeout(() => setRunning(false), 350 * (OUTPUT.length + 1)));
  };

  return (
    <Section id="coding">
      <div className="grid items-end gap-10 lg:grid-cols-[1fr_1fr]">
        <div>
          <SectionTitle
            align="left"
            eyebrow="Round 1 · Coding"
            title={
              <>
                Code with an interviewer, <span className="text-brand">not a test runner.</span>
              </>
            }
          />
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {personas.chip.name}, the coding Looper, runs the round the way big-tech interviewers do, phase by phase.
          </p>
        </div>
        <Bullets
          items={[
            "MAANG-level questions at Junior to Staff level",
            "A real editor in Python, JavaScript, TypeScript, Java, C++ or Go",
            "Your code runs in an isolated sandbox with built-in tests",
            "Follow-ups on complexity, edge cases and optimization",
          ]}
        />
      </div>

      <div className="mt-12 space-y-4">
        <div role="tablist" aria-label="Coding phases" className="flex flex-wrap gap-2">
          {PHASES.map((p, i) => (
            <button
              key={p}
              role="tab"
              aria-selected={phase === i}
              onClick={() => setPhase(i)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                phase === i ? "border-brand bg-brand text-brand-foreground" : i < phase ? "border-brand/40 text-brand" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {i + 1}. {p}
            </button>
          ))}
        </div>
        <p className="min-h-7 text-base text-muted-foreground" aria-live="polite">
          {PHASE_TEXT[PHASES[phase]!]}
        </p>

        {/* Product demo (after the live fulloop.ai demo): program window | webcam tiles + Looper chat. */}
        <div className="relative rounded-2xl border bg-brand-soft/60 p-3 md:p-5">
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Card className="gap-0 overflow-hidden py-0 shadow-none">
              <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
                <h3 className="text-lg font-semibold">Program window</h3>
                <Button className="h-9 gap-1.5 bg-brand px-4 text-brand-foreground hover:bg-brand/90" onClick={run} disabled={running} aria-label="Run the tests">
                  {running ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />} Run
                </Button>
              </div>
              <Tabs value={lang} onValueChange={setLang} className="gap-0">
                <div className="flex items-center justify-between border-b px-3 py-2">
                  <TabsList className="h-9">
                    {Object.keys(CODE).map((k) => (
                      <TabsTrigger key={k} value={k} className="px-3 text-sm capitalize">
                        {k === "javascript" ? "JavaScript" : k}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  <span className="hidden text-sm text-muted-foreground sm:block">Minimum meeting rooms · Medium</span>
                </div>
                {Object.entries(CODE).map(([k, v]) => (
                  <TabsContent key={k} value={k}>
                    <pre className="min-h-[288px] overflow-x-auto p-4 font-mono text-[14px] leading-6" aria-label={v.file}>
                      {v.code.split("\n").map((l, i) => (
                        <div key={i} className="whitespace-pre">
                          <span className="mr-4 inline-block w-5 select-none text-right text-muted-foreground/50">{i + 1}</span>
                          {highlight(l)}
                        </div>
                      ))}
                    </pre>
                  </TabsContent>
                ))}
              </Tabs>
              <div className="border-t bg-muted/40 px-4 py-3 font-mono text-[13.5px] leading-6" aria-live="polite">
                <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                  Output window {lines.length === OUTPUT.length && <Badge className="bg-emerald-600 text-white">exit 0 · 38 ms</Badge>}
                </div>
                {lines.length === 0 && !running && <p className="text-muted-foreground">Press Run to execute the tests in main.</p>}
                {lines.map((l) => (
                  <p key={l}>
                    <span className="text-emerald-600">{l.slice(0, 4)}</span>
                    {l.slice(4)}
                  </p>
                ))}
              </div>
            </Card>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <VideoTile label={personas.chip.name} speaking>
                  <img src={personas.chip.src} alt={`${personas.chip.name}, the coding Looper`} width={160} height={160} className="size-full object-cover" />
                  <Badge className="absolute bottom-2 left-2 gap-1 bg-black/60 text-white backdrop-blur">
                    <Timer className="size-3.5" aria-hidden /> 18:25
                  </Badge>
                </VideoTile>
                <VideoTile label="You">
                  <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted">
                    <span className="flex size-14 items-center justify-center rounded-full bg-foreground text-lg font-semibold text-background">Y</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Mic className="size-3.5" aria-hidden /> Mic on
                    </span>
                  </div>
                </VideoTile>
              </div>
              <Card className="flex-1 gap-0 py-0 shadow-none">
                <div className="flex items-center gap-2.5 border-b px-4 py-3">
                  <img src={personas.chip.src} alt="" width={32} height={32} className="size-8 rounded-full object-cover" />
                  <span className="font-semibold">Looper {personas.chip.name}</span>
                  <Badge variant="secondary" className="ml-auto bg-brand-soft text-brand">Live</Badge>
                </div>
                <div className="flex flex-col gap-3 p-4" aria-label="Interview chat">
                  <Bubble who="ai" avatar={personas.chip.src}>
                    Given an array of meeting times, return the minimum number of rooms. Walk me through your approach first.
                  </Bubble>
                  <Bubble who="you">Sort by start, keep a min-heap of end times, and reuse a room when it frees up.</Bubble>
                  <Bubble who="ai" avatar={personas.chip.src}>
                    Good. What's the complexity, and what if a meeting ends exactly when another starts?
                  </Bubble>
                </div>
              </Card>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 hidden items-center justify-center lg:flex">
            <div className="pointer-events-auto">
              <VideoDialog
                title="Coding interview with Chip"
                description="A real coding round: problem, approach, code and follow-ups."
                videos={[{ key: "coding", label: "Coding", src: "/assets/marketing/videos/codingVid.mp4", poster: "/assets/marketing/videos/codingVid-poster.png" }]}
                trigger={
                  <button
                    type="button"
                    aria-label="Watch the coding interview demo"
                    className="group relative flex size-20 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-[0_12px_40px_-8px_rgb(71_59_206/0.6)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-[4px] focus-visible:ring-ring/50"
                  >
                    <span className="absolute inset-0 animate-ping rounded-full bg-brand/30 motion-reduce:hidden" aria-hidden />
                    <Play className="relative size-8 translate-x-0.5" fill="currentColor" aria-hidden />
                  </button>
                }
              />
            </div>
          </div>
        </div>
        <div className="lg:hidden">
          <VideoDialog
            title="Coding interview with Chip"
            description="A real coding round: problem, approach, code and follow-ups."
            videos={[{ key: "coding", label: "Coding", src: "/assets/marketing/videos/codingVid.mp4", poster: "/assets/marketing/videos/codingVid-poster.png" }]}
          />
        </div>
      </div>
    </Section>
  );
}

function VideoTile({ label, speaking, children }: { label: string; speaking?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden rounded-xl border bg-card", speaking && "ring-2 ring-brand")}>
      {children}
      <span className="absolute right-2 top-2 rounded-md bg-background/85 px-2 py-0.5 text-xs font-medium backdrop-blur">{label}</span>
    </div>
  );
}
