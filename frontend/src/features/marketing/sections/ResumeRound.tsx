import { useState } from "react";
import { personas } from "@/components/app/brand";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Bubble, Bullets, Section, SectionTitle, VideoDialog, Window } from "./common";

type Item = { id: string; text: string; question: string; relevance: number; skill: string; note: string };

/** Fictional resume ("Looper Pal", from the Fulloop resume demo). */
const ROLES: { company: string; title: string; dates: string; items: Item[] }[] = [
  {
    company: "Uber · Sunnyvale, CA",
    title: "Client engineering team lead, Uber Eats Growth",
    dates: "Feb 2023 – Nov 2023",
    items: [
      {
        id: "u1",
        text: "Led experimental growth projects on promotions and gamification for early adopters.",
        question: "How did you decide which experiments to run first, and how did you measure that one actually worked?",
        relevance: 90,
        skill: "Product sense & experimentation",
        note: "Strong match: the JD asks for growth and A/B testing experience.",
      },
      {
        id: "u2",
        text: "Led a team of 6 client engineers; set up code review and on-call for a fast-growing org.",
        question: "Tell me about a time the on-call setup failed. What did you change, and who owned the fix?",
        relevance: 85,
        skill: "Leadership & ownership",
        note: "Matches the JD's tech-lead expectations; Olive checks what you owned vs. the team.",
      },
    ],
  },
  {
    company: "Snap · Mountain View, CA",
    title: "Senior Android team lead, App Platform",
    dates: "Mar 2019 – May 2022",
    items: [
      {
        id: "s1",
        text: "Moved mobile data storage and syncing to a new framework, improving app speed by 50%+.",
        question: "Walk me through the sync protocol. How did you handle conflicts when two devices edited the same data offline?",
        relevance: 95,
        skill: "Mobile architecture & data sync",
        note: "Top match: the JD centers on offline-first mobile data.",
      },
      {
        id: "s2",
        text: "Built a new Snapchat lens explorer tab, projected to grow AR revenue by 10%+.",
        question: "How did you validate the 10% projection, and what would you have done if it didn't hold?",
        relevance: 70,
        skill: "Impact & metrics",
        note: "Partial match; probes whether the metric claim is solid.",
      },
    ],
  },
];

const ALL = ROLES.flatMap((r) => r.items);

export function ResumeRound() {
  const [sel, setSel] = useState(ALL[2]!.id);
  const item = ALL.find((x) => x.id === sel)!;
  return (
    <Section id="resume-jd">
      <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionTitle
            align="left"
            eyebrow="Round 3 · Resume & JD"
            title={
              <>
                Questions from <span className="text-brand">your own resume.</span>
              </>
            }
          />
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {personas.poppy.name} reviews your resume against the job description. Then {personas.olive.name} screens you on it, the way a hiring panel would.
          </p>
          <div className="mt-7">
            <Bullets
              items={[
                "Relevance, skills and experience scored against the role",
                "Deep-dive questions on what you built and what you owned",
                "Gap probes for JD skills your resume doesn't show",
                "Authenticity checks: vague answers get follow-ups",
              ]}
            />
          </div>
          <div className="mt-8">
            <VideoDialog
              title="Resume review & tech screening"
              description="Poppy scores a resume against the role, then Olive runs the screening round."
              videos={[
                { key: "resume", label: "Resume review", src: "/assets/marketing/videos/resumeDemoVid.mp4", poster: "/assets/marketing/videos/resumeDemoVid-poster.png" },
                { key: "screen", label: "Tech screening", src: "/assets/marketing/videos/prescreeningVid.mp4", poster: "/assets/marketing/videos/prescreeningVid-poster.png" },
              ]}
            />
          </div>
        </div>

        <Window title="Looper Pal · resume.pdf (sample)">
          <div className="grid md:grid-cols-[1.15fr_0.85fr]">
            <div className="border-b p-5 md:border-b-0 md:border-r">
              <p className="text-lg font-semibold">Looper Pal</p>
              <p className="text-sm text-muted-foreground">Senior mobile engineer · sample resume</p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Work experience</p>
              <div className="mt-2 space-y-4">
                {ROLES.map((r) => (
                  <div key={r.company}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <p className="text-sm font-semibold">{r.company}</p>
                      <p className="text-xs text-muted-foreground">{r.dates}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.title}</p>
                    <ul className="mt-2 space-y-1.5" role="listbox" aria-label={`${r.company} highlights`}>
                      {r.items.map((it) => (
                        <li key={it.id}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={sel === it.id}
                            onClick={() => setSel(it.id)}
                            className={cn(
                              "w-full rounded-md border border-transparent px-2.5 py-1.5 text-left text-sm leading-relaxed transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                              sel === it.id ? "border-brand/60 bg-brand-soft" : "hover:bg-muted",
                            )}
                          >
                            {it.text}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-4 p-5" aria-live="polite">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <img src={personas.poppy.src} alt="" className="size-6 rounded-full object-cover" width={24} height={24} />
                    JD relevance
                  </span>
                  <span className="font-semibold text-brand">{item.relevance}%</span>
                </div>
                <Progress value={item.relevance} className="mt-2 h-2 [&>[data-slot=progress-indicator]]:bg-brand" />
                <p className="mt-2 text-sm text-muted-foreground">{item.note}</p>
              </div>
              <Badge variant="outline" className="w-fit rounded-full px-3 py-1 text-sm font-normal">
                Tests: {item.skill}
              </Badge>
              <div>
                <p className="mb-2 text-sm font-medium text-muted-foreground">{personas.olive.name} asks</p>
                <Bubble who="ai" avatar={personas.olive.src}>
                  {item.question}
                </Bubble>
              </div>
            </div>
          </div>
        </Window>
      </div>
    </Section>
  );
}
