import { Quote } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { testimonials } from "../content";
import { prefersReducedMotion } from "../useStats";
import { Section, SectionTitle } from "./common";

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export function Testimonials() {
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!api || paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => api.scrollNext(), 5000);
    return () => window.clearInterval(id);
  }, [api, paused]);

  return (
    <Section id="testimonials">
      <SectionTitle eyebrow="From candidates" title={<>What it feels like to <span className="text-brand">practice here.</span></>} />
      <div className="mx-auto mt-12 max-w-[1100px] px-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} aria-label="Candidate testimonials">
          <CarouselContent>
            {testimonials.map((t) => (
              <CarouselItem key={t.name} className="md:basis-1/2 lg:basis-1/3">
                <Card className="h-full shadow-none">
                  <CardContent className="flex h-full flex-col gap-5">
                    <Quote className="size-6 text-brand" aria-hidden />
                    <p className="flex-1 text-[17px] leading-relaxed">{t.quote}</p>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10">
                        <AvatarFallback className="bg-brand-soft text-sm font-semibold text-brand">{initials(t.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-base font-semibold">{t.name}</p>
                        <p className="text-sm text-muted-foreground">{t.school}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
        <p className="mt-6 text-center text-sm text-muted-foreground">From candidates who practiced on Prepto, Fulloop's original practice app.</p>
      </div>
    </Section>
  );
}
