import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { candidateSchools, customerCompanies, historicalStats } from "../content";
import { formatCount, prefersReducedMotion, useCountUp, useInView, usePublicStats } from "../useStats";

function Stat({ value, suffix, label, note, start, live }: { value: number; suffix: string; label: string; note: string; start: boolean; live?: boolean }) {
  const n = useCountUp(value, start);
  return (
    <Card className="gap-1 shadow-none">
      <CardContent className="space-y-1.5">
        <div className="flex items-center gap-2">
          <p className="text-4xl font-bold tracking-[-0.03em] tabular-nums md:text-5xl">
            {formatCount(n)}
            <span className="text-brand">{suffix}</span>
          </p>
          {live && (
            <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs text-muted-foreground" title="Updated from the live service">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              live
            </span>
          )}
        </div>
        <p className="text-base font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

/** Text-only marquee (no trademark logos). Static row when reduced motion is preferred. */
export function Marquee({ label, items }: { label: string; items: string[] }) {
  const still = prefersReducedMotion();
  const row = (
    <ul className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((t) => (
        <li key={t} className="whitespace-nowrap text-2xl font-semibold tracking-tight text-muted-foreground/80 md:text-3xl">
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <div>
      <p className="mb-4 text-center text-sm font-medium text-muted-foreground">{label}</p>
      <div className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className={cn("flex", !still && "animate-[marquee_30s_linear_infinite] group-hover:[animation-play-state:paused]")}>
          {row}
          {!still && <div aria-hidden>{row}</div>}
        </div>
      </div>
    </div>
  );
}

/** "Used by teams at" strip; renders nothing until real customer companies are listed in content.ts. */
export function CustomerStrip({ companies = customerCompanies }: { companies?: string[] }) {
  if (companies.length === 0) return null;
  return <Marquee label="Used by teams at" items={companies} />;
}

export function SocialProof() {
  const { data, isSuccess } = usePublicStats();
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <section aria-label="Fulloop by the numbers" className="border-t px-4 py-16 md:px-6 md:py-20">
      <div ref={ref} className="mx-auto max-w-[1200px] space-y-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {historicalStats.map((s) => (
            <Stat key={s.key} value={s.value} suffix={s.suffix} label={s.label} note={s.note} start={inView} />
          ))}
          {isSuccess && data ? (
            <Stat
              value={data.interviewsCompleted}
              suffix=""
              label="interviews completed here"
              note={`${formatCount(data.questionsAnswered)} answers · ${formatCount(data.codeRuns)} code runs`}
              start={inView}
              live
            />
          ) : (
            <Stat value={3} suffix=" rounds" label="in one practice loop" note="Coding, system design, resume & JD" start={inView} />
          )}
        </div>
        <CustomerStrip />
        <Marquee label="Candidates have practiced from" items={candidateSchools} />
      </div>
    </section>
  );
}
