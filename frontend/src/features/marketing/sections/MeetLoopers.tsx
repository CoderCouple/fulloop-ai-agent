import { useState } from "react";
import { personas, type PersonaKey } from "@/components/app/brand";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Section, SectionTitle } from "./common";

const ORDER: PersonaKey[] = ["chip", "cherry", "olive", "poppy", "berry"];

/** Interactive Looper selector (after Fulloop's WelcomeToFulloop): pick a Looper → large card. */
export function MeetLoopers() {
  const [key, setKey] = useState<PersonaKey>("chip");
  const p = personas[key];
  return (
    <Section id="interviewers">
      <SectionTitle
        eyebrow="Meet the Loopers"
        title={
          <>
            One AI interviewer <span className="text-brand">for every round.</span>
          </>
        }
        subtitle="Each Looper specializes in one round of the loop, with its own questions, follow-ups and rubric."
      />
      <div className="mt-12 flex justify-center">
        <ToggleGroup
          type="single"
          value={key}
          onValueChange={(v) => v && setKey(v as PersonaKey)}
          variant="outline"
          className="flex-wrap justify-center gap-2 shadow-none"
          aria-label="Choose a Looper"
        >
          {ORDER.map((k) => (
            <ToggleGroupItem
              key={k}
              value={k}
              className="h-auto gap-2 rounded-full! border px-3 py-1.5 text-[15px] data-[state=on]:border-brand data-[state=on]:bg-brand-soft data-[state=on]:text-brand"
              aria-label={`${personas[k].name}, ${personas[k].role}`}
            >
              <img src={personas[k].src} alt="" className="size-7 rounded-full object-cover" width={28} height={28} loading="lazy" />
              {personas[k].name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <Card className="mx-auto mt-8 max-w-5xl overflow-hidden py-0 shadow-none" aria-live="polite">
        <CardContent className="grid items-center gap-0 p-0 md:grid-cols-2">
          <div className="relative flex justify-center bg-gradient-to-b from-brand-soft to-background p-8 md:p-10">
            <img key={p.key} src={p.src} alt={`${p.name}, ${p.role}`} width={512} height={512} className="size-64 rounded-full object-cover shadow-xl animate-in fade-in zoom-in-95 duration-300 md:size-72" />
            <Badge className="absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-background px-3 py-1 text-sm font-medium text-foreground shadow-md animate-in fade-in slide-in-from-top-1">
              {p.skills[0]}
            </Badge>
            <Badge className="absolute bottom-8 left-6 rounded-full bg-background px-3 py-1 text-sm font-medium text-foreground shadow-md animate-in fade-in slide-in-from-left-1">
              {p.skills[1]}
            </Badge>
            <Badge className="absolute bottom-8 right-6 rounded-full bg-brand px-3 py-1 text-sm font-medium text-brand-foreground shadow-md animate-in fade-in slide-in-from-right-1">
              {p.skills[2]}
            </Badge>
          </div>
          <div className="p-8 md:p-10">
            <div className="flex items-center gap-3">
              <img src={p.icon} alt="" className="size-10 object-contain" width={40} height={40} />
              <Badge variant="secondary" className="rounded-full text-sm">{p.round}</Badge>
            </div>
            <h3 className="mt-5 text-4xl font-bold tracking-[-0.03em]">{p.name}</h3>
            <p className="mt-1 text-lg text-brand">{p.role}</p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{p.blurb}</p>
            <ul className="mt-6 space-y-2 text-base">
              {p.skills.map((s) => (
                <li key={s} className="flex items-center gap-2.5">
                  <span className="size-1.5 rounded-full bg-brand" aria-hidden /> {s}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </Section>
  );
}
