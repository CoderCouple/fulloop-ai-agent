import { ArrowRight, Check, Lightbulb, Play } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { personas } from "@/components/app/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Bubble, Window } from "./common";

export type RoundKey = "coding" | "system_design" | "resume_jd";

const ROUNDS: { key: RoundKey; label: string; caption: string }[] = [
  { key: "coding", label: "Coding", caption: "You explain, write and run code. Chip probes like a senior engineer would." },
  { key: "system_design", label: "System design", caption: "Talk through the design. Cherry follows up on bottlenecks, failures and cost." },
  { key: "resume_jd", label: "Resume & JD", caption: "Olive asks about your own projects and the role you're targeting." },
];

const PERSONA_FOR: Record<RoundKey, (typeof personas)[keyof typeof personas]> = {
  coding: personas.chip,
  system_design: personas.cherry,
  resume_jd: personas.olive,
};

export function Hero({ startHref }: { startHref: string }) {
  const [round, setRound] = useState<RoundKey>("coding");
  const active = ROUNDS.find((r) => r.key === round)!;
  const team = Object.values(personas);
  return (
    <section className="relative overflow-hidden px-4 pb-24 pt-16 md:px-6 md:pt-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-70 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)]"
      />
      <div className="mx-auto max-w-[1200px] text-center">
        <Badge variant="outline" className="mb-7 gap-2 rounded-full px-3.5 py-1.5 text-sm font-normal text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden />
          AI interviewers for coding, system design and resume rounds
        </Badge>
        <h1 className="mx-auto max-w-5xl text-[44px] font-bold leading-[1.03] tracking-[-0.04em] sm:text-7xl md:text-[92px]">
          Interview practice
          <br />
          that <span className="text-brand">actually probes.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-[42rem] text-balance text-lg leading-relaxed text-muted-foreground md:text-xl">
          AI interviewers called Loopers ask one question at a time, dig into your reasoning and run your code. You leave with a scorecard you can act on.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Button asChild className="h-12 rounded-lg px-6 text-base">
            <Link to={startHref}>
              Start practicing free <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 rounded-lg px-5 text-base">
            <a href="#results">See a sample scorecard</a>
          </Button>
        </div>

        <a href="#interviewers" className="group mx-auto mt-10 flex w-fit items-center gap-3 rounded-full border bg-background/70 py-1.5 pl-1.5 pr-4 text-left backdrop-blur">
          <span className="flex -space-x-3">
            {team.map((p) => (
              <Tooltip key={p.name}>
                <TooltipTrigger asChild>
                  <img src={p.src} alt={p.name} width={40} height={40} className="size-10 rounded-full border-2 border-background bg-muted object-cover" />
                </TooltipTrigger>
                <TooltipContent>
                  {p.name} · {p.role}
                </TooltipContent>
              </Tooltip>
            ))}
          </span>
          <span className="text-sm">
            <span className="font-semibold">Meet the Loopers</span>
            <span className="block text-muted-foreground group-hover:text-foreground">One AI interviewer for every round of the loop</span>
          </span>
        </a>

        <div className="mt-16">
          <Tabs value={round} onValueChange={(v) => setRound(v as RoundKey)} className="items-center">
            <TabsList className="h-11 p-1">
              {ROUNDS.map((r) => (
                <TabsTrigger key={r.key} value={r.key} className="px-4 text-[15px]">
                  {r.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <p className="mt-3 text-[15px] text-muted-foreground" aria-live="polite">
            {active.caption}
          </p>
          <ProductMock round={round} />
        </div>
      </div>
    </section>
  );
}

const MOCK_CHAT: Record<RoundKey, ReactNode> = {
  coding: (
    <>
      <Bubble who="ai" avatar={personas.chip.src}>Given an array of meetings, return the minimum number of rooms needed. What's your approach?</Bubble>
      <Bubble who="you">Sort by start time and keep a min‑heap of end times. Pop rooms that are free, push the new end.</Bubble>
      <Bubble who="ai" avatar={personas.chip.src}>Good. What's the complexity, and what happens when one meeting ends exactly when another starts?</Bubble>
      <Badge variant="outline" className="gap-1 self-start rounded-full font-normal text-muted-foreground">
        <Lightbulb className="size-3" /> Hint 1 used
      </Badge>
    </>
  ),
  system_design: (
    <>
      <Bubble who="ai" avatar={personas.cherry.src}>Design a URL shortener for 100M new links a month. Where do you start?</Bubble>
      <Bubble who="you">Requirements first: reads dominate, ~100:1. Then estimates: about 40 writes/s, 4k reads/s at peak.</Bubble>
      <Bubble who="ai" avatar={personas.cherry.src}>Nice. How do you generate short codes without collisions across regions?</Bubble>
    </>
  ),
  resume_jd: (
    <>
      <Bubble who="ai" avatar={personas.olive.src}>How did you partition the Kafka topics in the payments migration, and why that key?</Bubble>
      <Bubble who="you">By merchant ID, so each merchant's events stay ordered. Hot merchants got dedicated partitions.</Bubble>
      <Bubble who="ai" avatar={personas.olive.src}>What did you personally own there, and what was the team's?</Bubble>
    </>
  ),
};

function ProductMock({ round }: { round: RoundKey }) {
  const persona = PERSONA_FOR[round];
  const title = {
    coding: "Coding · Senior · Question 2 of 3",
    system_design: "System design · Staff · Question 1 of 1",
    resume_jd: "Resume & JD · Mid · Question 3 of 6",
  }[round];
  return (
    <Window
      title={title}
      className="mx-auto mt-6 max-w-[1140px]"
      right={
        <span className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
          <img src={persona.src} alt="" className="size-6 rounded-full object-cover" width={24} height={24} /> {persona.name}
        </span>
      }
    >
      <div className="grid min-h-[460px] md:grid-cols-[1fr_1.25fr_0.85fr]">
        <div className="flex flex-col gap-3.5 border-b p-5 md:border-b-0 md:border-r">{MOCK_CHAT[round]}</div>
        <div className="hidden border-r md:block">{round === "coding" ? <EditorMock /> : round === "system_design" ? <DiagramMock /> : <ResumeMock />}</div>
        <div className="hidden p-5 md:block">
          <p className="text-sm font-medium text-muted-foreground">Live coaching</p>
          <div className="mt-3 rounded-lg border p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Last answer</span>
              <Badge className="bg-brand text-brand-foreground">7.5</Badge>
            </div>
            <p className="mt-2 flex gap-1.5 text-sm text-muted-foreground">
              <Check className="mt-0.5 size-3.5 shrink-0 text-brand" /> Clear approach and data structure
            </p>
            <p className="mt-1 flex gap-1.5 text-sm text-muted-foreground">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" /> Didn't state the edge case
            </p>
          </div>
          <div className="mt-4 space-y-3">
            {(["Problem solving", "Communication", "Optimization"] as const).map((d, i) => (
              <div key={d}>
                <div className="flex justify-between text-[13px] text-muted-foreground">
                  <span>{d}</span>
                  <span>{[8, 7, 6][i]}</span>
                </div>
                <Progress value={[80, 70, 60][i]} className="mt-1.5 h-1.5 [&>[data-slot=progress-indicator]]:bg-brand" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Window>
  );
}

const CODE = `import heapq

def min_rooms(meetings):
    meetings.sort()
    ends = []
    for start, end in meetings:
        if ends and ends[0] <= start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)`;

const KW = /\b(import|def|for|in|if|and|return|function|const|let|int|new|else|while)\b/g;

export function highlight(line: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(KW)) {
    out.push(line.slice(last, m.index));
    out.push(
      <span key={m.index} className="text-brand">
        {m[0]}
      </span>,
    );
    last = (m.index ?? 0) + m[0].length;
  }
  out.push(line.slice(last));
  return out;
}

function EditorMock() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <span className="text-sm text-muted-foreground">solution.py</span>
        <span className="inline-flex items-center gap-1 rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background">
          <Play className="size-3" /> Run
        </span>
      </div>
      <pre className="flex-1 overflow-hidden p-4 font-mono text-[13.5px] leading-6">
        {CODE.split("\n").map((l, i) => (
          <div key={i} className="whitespace-pre">
            <span className="mr-4 inline-block w-4 select-none text-right text-muted-foreground/50">{i + 1}</span>
            {highlight(l)}
          </div>
        ))}
      </pre>
      <div className="border-t px-4 py-2.5 font-mono text-[12.5px] leading-5 text-muted-foreground">
        <span className="text-emerald-600">PASS</span> 2 · <span className="text-emerald-600">PASS</span> 1 · <span className="text-emerald-600">PASS</span> 3 · exit 0 · 41 ms
      </div>
    </div>
  );
}

function DiagramMock() {
  const box = "rounded-md border bg-background px-3 py-2 text-center text-[13px] font-medium";
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]">
      <div className={box}>Client</div>
      <div className="h-4 w-px bg-border" />
      <div className={cn(box, "border-brand text-brand")}>API gateway</div>
      <div className="h-4 w-px bg-border" />
      <div className="flex gap-3">
        <div className={box}>Write service</div>
        <div className={box}>Read service</div>
      </div>
      <div className="h-4 w-px bg-border" />
      <div className="flex flex-wrap justify-center gap-3">
        <div className={box}>Key generator</div>
        <div className={box}>Cache</div>
        <div className={box}>KV store</div>
      </div>
    </div>
  );
}

function ResumeMock() {
  return (
    <div className="space-y-3 p-5 text-sm">
      <p className="font-medium text-muted-foreground">From your resume</p>
      {[
        ["Payments migration to Kafka", "Probed: partitioning, ordering, ownership"],
        ["Led 4-person platform team", "Next: delivery under pressure"],
        ["Spark batch jobs", "Gap vs JD: streaming at scale"],
      ].map(([a, b], i) => (
        <div key={a} className={cn("rounded-lg border p-3", i === 0 && "border-brand/60 bg-brand-soft")}>
          <p className="font-medium">{a}</p>
          <p className="mt-0.5 text-muted-foreground">{b}</p>
        </div>
      ))}
    </div>
  );
}
