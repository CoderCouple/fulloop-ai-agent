import { assets, personas } from "@/components/app/brand";
import { DimensionBar } from "@/components/app/dimension-bar";
import { MetricCard } from "@/components/app/metric-card";
import { ScoreRing } from "@/components/app/score-ring";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCountUp, useInView } from "../useStats";
import { Bubble, Bullets, Section, SectionTitle, Window } from "./common";
import { highlight } from "./Hero";

const DIMS: [string, number, string][] = [
  ["problemUnderstanding", 8.5, "Asked about overlapping endpoints before coding."],
  ["problemSolving", 8.0, "Reached the heap approach after one hint."],
  ["coding", 7.5, "Clean code; one off-by-one in the first run."],
  ["debugging", 7.0, "Found the bug from the failing test quickly."],
  ["optimization", 6.0, "Didn't consider the two-pointer alternative."],
  ["communication", 8.5, "Explained trade-offs clearly throughout."],
];

const QUESTIONS = [
  { t: "Minimum meeting rooms", s: 7.8, w: 1.5, good: "Correct heap solution with O(n log n) analysis.", fix: "State the end == start edge case before coding." },
  { t: "Merge interval into sorted list", s: 7.2, w: 1.5, good: "Clear single-pass idea.", fix: "Handle the empty-list case; one hint used." },
];

const YOURS = `def min_rooms(meetings):
    meetings.sort()
    ends = []
    for start, end in meetings:
        if ends and ends[0] <= start:
            heapq.heappop(ends)
        heapq.heappush(ends, end)
    return len(ends)`;

const IDEAL = `def min_rooms(meetings):
    starts = sorted(s for s, _ in meetings)
    ends = sorted(e for _, e in meetings)
    rooms = j = 0
    for s in starts:
        if s < ends[j]: rooms += 1
        else: j += 1
    return rooms`;

function Code({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono text-[13px] leading-6">
      {code.split("\n").map((l, i) => (
        <div key={i} className="whitespace-pre">
          {highlight(l)}
        </div>
      ))}
    </pre>
  );
}

export function Results() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const score = useCountUp(76, inView, 1200) / 10;
  return (
    <Section id="results">
      <SectionTitle
        eyebrow="Results"
        title={
          <>
            A scorecard you can <span className="text-brand">actually use.</span>
          </>
        }
        subtitle="Every interview ends with a detailed report: scores for each skill with evidence, feedback per question, your solution next to an ideal one, and the full transcript."
      />
      <div ref={ref} className="mt-14 grid items-start gap-10 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-6">
          <Bullets
            items={[
              "Overall score from significance-weighted questions, minus a small hint penalty",
              "Skill scores calibrated to your level, each with quoted evidence",
              "Per-question feedback and a model-answer outline",
              "Your solution vs. ideal solutions with complexity",
              "A study plan for the topics that cost you points",
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <MetricCard icon={assets.metrics.time} label="Time used" value="38 min" />
            <MetricCard icon={assets.metrics.bugs} label="Bugs found" value="1" />
            <MetricCard icon={assets.metrics.complexity} label="Complexity" value="O(n log n)" />
            <MetricCard icon={assets.metrics.efficiency} label="Hints used" value="1" />
            <MetricCard icon={assets.metrics.difficulty} label="Difficulty" value="Medium" />
            <MetricCard icon={assets.metrics.tier} label="Level" value="Senior" />
          </div>
        </div>

        <Window title="Scorecard · Coding · Senior">
          <Tabs defaultValue="overview" className="gap-0">
            <div className="border-b px-4 py-2.5">
              <TabsList className="h-10">
                {["overview", "questions", "solution", "transcript"].map((t) => (
                  <TabsTrigger key={t} value={t} className="px-3 text-sm capitalize">
                    {t}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            <TabsContent value="overview" className="p-5 md:p-6">
              <div className="flex flex-wrap items-center gap-5">
                <ScoreRing score={score} size={120} />
                <div>
                  <Badge className="bg-brand-soft text-brand">Hire</Badge>
                  <p className="mt-2 text-xl font-semibold">Strong, well-explained solutions</p>
                  <p className="text-base text-muted-foreground">2 questions · 1 hint · 38 min</p>
                </div>
              </div>
              <div className="mt-6 grid gap-x-8 gap-y-1 md:grid-cols-2">
                {DIMS.map(([n, s, f]) => (
                  <DimensionBar key={n} name={n} score={inView ? s : 0} feedback={f} />
                ))}
              </div>
              <Card className="mt-5 gap-2 bg-muted/40 py-4 shadow-none">
                <CardHeader className="px-4">
                  <CardTitle className="text-base">Study next</CardTitle>
                </CardHeader>
                <CardContent className="px-4 text-base text-muted-foreground">Sweep-line techniques · stating edge cases before coding · two-pointer patterns</CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="questions" className="p-5 md:p-6">
              <Accordion type="single" collapsible defaultValue="q0">
                {QUESTIONS.map((q, i) => (
                  <AccordionItem key={q.t} value={`q${i}`}>
                    <AccordionTrigger className="text-base">
                      <span className="flex flex-1 items-center gap-3">
                        {q.t}
                        <Badge variant="secondary">{q.s}/10</Badge>
                        <span className="text-sm font-normal text-muted-foreground">weight {q.w}</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-2 text-base">
                      <p>
                        <span className="font-medium">Went well:</span> <span className="text-muted-foreground">{q.good}</span>
                      </p>
                      <p>
                        <span className="font-medium">To improve:</span> <span className="text-muted-foreground">{q.fix}</span>
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </TabsContent>
            <TabsContent value="solution" className="grid gap-4 p-5 md:grid-cols-2 md:p-6">
              <div>
                <p className="mb-2 flex items-center justify-between text-sm font-medium">
                  Your solution <Badge variant="outline">O(n log n) · O(n)</Badge>
                </p>
                <Code code={YOURS} />
              </div>
              <div>
                <p className="mb-2 flex items-center justify-between text-sm font-medium">
                  Ideal: two pointers <Badge className="bg-brand-soft text-brand">O(n log n) · O(n)</Badge>
                </p>
                <Code code={IDEAL} />
              </div>
            </TabsContent>
            <TabsContent value="transcript" className="flex flex-col gap-3 p-5 md:p-6">
              <Bubble who="ai" avatar={personas.chip.src}>Before we code: what happens when one meeting ends exactly when another starts?</Bubble>
              <Bubble who="you">Then they can share a room, so I pop when ends[0] &lt;= start.</Bubble>
              <Bubble who="ai" avatar={personas.chip.src}>Good. Can you do it without a heap?</Bubble>
            </TabsContent>
          </Tabs>
        </Window>
      </div>
    </Section>
  );
}
