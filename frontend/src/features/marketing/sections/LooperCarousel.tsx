import { useEffect, useState } from "react";
import { personas, type PersonaKey } from "@/components/app/brand";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "../useStats";

export const LOOPER_ORDER: PersonaKey[] = ["chip", "cherry", "olive", "poppy", "berry"];

/**
 * Hero Looper carousel (after the live fulloop.ai "WelcomeToFulloop" carousel): the centred card is
 * large with skills; neighbours are smaller and faded. Loops, keyboard accessible, autoplays every
 * 5s (paused on hover/focus, off with reduced motion).
 */
export function LooperCarousel({ autoplayMs = 5000 }: { autoplayMs?: number }) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => api.scrollNext(), autoplayMs);
    return () => window.clearInterval(id);
  }, [api, paused, autoplayMs]);

  return (
    <div
      id="interviewers"
      className="relative mx-auto mt-14 max-w-[1100px] scroll-mt-24 px-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Carousel setApi={setApi} opts={{ loop: true, align: "center" }} aria-label="Meet the Loopers, your AI interviewers">
        <CarouselContent className="py-6">
          {LOOPER_ORDER.map((key, i) => {
            const p = personas[key];
            const active = i === selected;
            return (
              <CarouselItem key={key} className="basis-[82%] sm:basis-1/2 lg:basis-[38%]" aria-current={active ? "true" : undefined}>
                <Card
                  className={cn(
                    "relative h-full gap-0 overflow-hidden py-0 text-center transition-all duration-500 motion-reduce:transition-none",
                    active ? "scale-100 opacity-100 shadow-[0_24px_60px_-28px_rgb(71_59_206/0.45)] ring-1 ring-brand/30" : "scale-[0.86] opacity-45 shadow-none",
                  )}
                >
                  <img src={p.icon} alt="" width={32} height={32} className="absolute right-4 top-4 size-8 object-contain" />
                  <CardContent className="flex flex-col items-center px-6 pb-7 pt-8">
                    <div className="rounded-full bg-brand-soft p-1.5">
                      <img src={p.src} alt={p.name} width={128} height={128} className="size-28 rounded-full object-cover md:size-32" />
                    </div>
                    <p className="mt-4 text-sm font-medium text-muted-foreground">{p.round}</p>
                    <h3 className="mt-1 text-2xl font-bold tracking-tight">{p.name}</h3>
                    <p className="text-base text-brand">{p.role}</p>
                    <div className={cn("mt-5 flex flex-wrap justify-center gap-2 transition-opacity", active ? "opacity-100" : "opacity-0")} aria-hidden={!active}>
                      {p.skills.map((s) => (
                        <Badge key={s} variant="outline" className="rounded-full bg-background px-3 py-1 text-[13px] font-normal">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious className="-left-2 size-10" />
        <CarouselNext className="-right-2 size-10" />
      </Carousel>
      <div className="mt-1 flex justify-center gap-2" role="tablist" aria-label="Choose a Looper">
        {LOOPER_ORDER.map((key, i) => (
          <button
            key={key}
            role="tab"
            aria-selected={i === selected}
            aria-label={`Show ${personas[key].name}`}
            onClick={() => api?.scrollTo(i)}
            className={cn("h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", i === selected ? "w-6 bg-brand" : "w-2 bg-border hover:bg-muted-foreground/40")}
          />
        ))}
      </div>
      <p className="mt-4 text-center text-[15px] text-muted-foreground" aria-live="polite">
        {personas[LOOPER_ORDER[selected]!].blurb}
      </p>
    </div>
  );
}
