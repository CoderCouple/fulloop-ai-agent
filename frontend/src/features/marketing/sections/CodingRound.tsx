import { Loader2, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { personas } from "@/components/app/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Bullets, Section, SectionTitle, VideoDialog, Window } from "./common";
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
      <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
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
          <div className="mt-7">
            <Bullets
              items={[
                "MAANG-level questions at Junior to Staff level",
                "A real editor in Python, JavaScript, TypeScript, Java, C++ or Go",
                "Your code runs in an isolated sandbox with built-in tests",
                "Follow-ups on complexity, edge cases and optimization",
              ]}
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <VideoDialog
              title="Coding interview with Chip"
              description="A real coding round: problem, approach, code and follow-ups."
              videos={[{ key: "coding", label: "Coding", src: "/assets/marketing/videos/codingVid.mp4", poster: "/assets/marketing/videos/codingVid-poster.png" }]}
            />
          </div>
        </div>

        <div className="space-y-4">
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
          <p className="min-h-12 text-base text-muted-foreground" aria-live="polite">
            {PHASE_TEXT[PHASES[phase]!]}
          </p>
          <Window
            title="Minimum meeting rooms · Medium"
            right={
              <Button size="sm" className="h-8 gap-1.5" onClick={run} disabled={running} aria-label="Run the tests">
                {running ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />} Run
              </Button>
            }
          >
            <Tabs value={lang} onValueChange={setLang} className="gap-0">
              <div className="border-b px-3 py-2">
                <TabsList className="h-9">
                  {Object.keys(CODE).map((k) => (
                    <TabsTrigger key={k} value={k} className="px-3 text-sm capitalize">
                      {k === "javascript" ? "JavaScript" : k}
                    </TabsTrigger>
                  ))}
                </TabsList>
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
                Output {lines.length === OUTPUT.length && <Badge className="bg-emerald-600 text-white">exit 0 · 38 ms</Badge>}
              </div>
              {lines.length === 0 && !running && <p className="text-muted-foreground">Press Run to execute the tests in main.</p>}
              {lines.map((l) => (
                <p key={l}>
                  <span className="text-emerald-600">{l.slice(0, 4)}</span>
                  {l.slice(4)}
                </p>
              ))}
            </div>
          </Window>
        </div>
      </div>
    </Section>
  );
}
