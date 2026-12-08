import { useState } from "react";
import { personas } from "@/components/app/brand";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Bullets, Bubble, Section, SectionTitle, Window } from "./common";

type Stage = {
  key: string;
  label: string;
  questions: string[];
  highlight: string[];
};

const STAGES: Stage[] = [
  { key: "req", label: "Requirements", questions: ["Who uses it, and what are the must-have features?", "Do links expire? Custom aliases? Analytics?"], highlight: ["Client"] },
  { key: "est", label: "Estimates", questions: ["100M new links a month: what's that in writes per second?", "What read:write ratio do you assume, and how much storage over 5 years?"], highlight: [] },
  { key: "api", label: "API", questions: ["What does the create endpoint return?", "How do you make the redirect fast and cacheable?"], highlight: ["API gateway"] },
  { key: "data", label: "Data model", questions: ["What's the key and what do you store with it?", "SQL or a key-value store, and why?"], highlight: ["KV store"] },
  { key: "arch", label: "Architecture", questions: ["Walk me through a write and a read end to end.", "Where does the short code come from?"], highlight: ["Write service", "Read service", "Key generator"] },
  { key: "deep", label: "Deep dive", questions: ["How do you generate codes without collisions across regions?", "What happens if the key generator goes down?"], highlight: ["Key generator"] },
  { key: "trade", label: "Trade-offs", questions: ["Where would you add a cache, and what's your eviction policy?", "What breaks first at 10x traffic?"], highlight: ["Cache", "Read service"] },
];

const BOXES = [["Client"], ["API gateway"], ["Write service", "Read service"], ["Key generator", "Cache", "KV store"]];

export function SystemDesignRound() {
  const [i, setI] = useState(0);
  const stage = STAGES[i]!;
  return (
    <Section id="system-design">
      <div className="grid items-start gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="order-2 space-y-4 lg:order-1">
          <div role="tablist" aria-label="System design stages" className="flex flex-wrap gap-2">
            {STAGES.map((s, idx) => (
              <button
                key={s.key}
                role="tab"
                aria-selected={i === idx}
                onClick={() => setI(idx)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  i === idx ? "border-brand bg-brand text-brand-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          <Window title={`URL shortener · Staff · ${stage.label}`}>
            <div className="grid md:grid-cols-[1.1fr_0.9fr]">
              <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 border-b p-6 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] md:border-b-0 md:border-r">
                {BOXES.map((row, r) => (
                  <div key={r} className="flex flex-col items-center gap-3">
                    {r > 0 && <div className="h-4 w-px bg-border" aria-hidden />}
                    <div className="flex flex-wrap justify-center gap-2.5">
                      {row.map((b) => {
                        const on = stage.highlight.includes(b);
                        return (
                          <div
                            key={b}
                            className={cn(
                              "rounded-md border bg-background px-3 py-2 text-sm font-medium transition-all duration-300",
                              on && "scale-105 border-brand bg-brand-soft text-brand shadow-sm",
                            )}
                          >
                            {b}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {stage.key === "est" && (
                  <div className="mt-3 grid w-full grid-cols-3 gap-2 text-center text-sm">
                    {[["~40/s", "writes"], ["~4k/s", "peak reads"], ["~3 TB", "5-year storage"]].map(([v, l]) => (
                      <div key={l} className="rounded-md border bg-background p-2">
                        <p className="font-semibold text-brand">{v}</p>
                        <p className="text-xs text-muted-foreground">{l}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-3 p-5" aria-live="polite">
                <p className="text-sm font-medium text-muted-foreground">{personas.cherry.name} asks</p>
                {stage.questions.map((q) => (
                  <Bubble key={q} who="ai" avatar={personas.cherry.src}>
                    {q}
                  </Bubble>
                ))}
              </div>
            </div>
          </Window>
        </div>
        <div className="order-1 lg:order-2">
          <SectionTitle
            align="left"
            eyebrow="Round 2 · System design"
            title={
              <>
                Defend your design, <span className="text-brand">stage by stage.</span>
              </>
            }
          />
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {personas.cherry.name}, the system design Looper, follows the arc real interviewers use and pushes where your design is weakest.
          </p>
          <div className="mt-7">
            <Bullets
              items={[
                "Requirements → estimates → API → data → architecture → deep dive",
                "Follow-ups on bottlenecks, failure modes, consistency and cost",
                "Calibrated to the level you pick, from Junior to Staff",
              ]}
            />
          </div>
          <div className="mt-7 flex flex-wrap gap-2">
            {personas.cherry.skills.map((s) => (
              <Badge key={s} variant="outline" className="rounded-full px-3 py-1 text-sm font-normal">
                {s}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
