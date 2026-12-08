import { ArrowRight, Server } from "lucide-react";
import { Link } from "react-router";
import { personas } from "@/components/app/brand";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { links } from "../content";
import { Section, SectionTitle } from "./common";

export function SelfHostTeaser() {
  return (
    <Section id="self-host-teaser">
      <Card className="overflow-hidden py-0 shadow-none">
        <CardContent className="grid items-center gap-8 p-8 md:grid-cols-[1.3fr_0.7fr] md:p-12">
          <div>
            <div className="flex items-center gap-2 text-brand">
              <Server className="size-5" aria-hidden />
              <span className="text-sm font-medium">Self-host</span>
            </div>
            <h3 className="mt-3 text-3xl font-bold tracking-[-0.03em] md:text-4xl">Run the whole loop on your own machine.</h3>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
              Bring your own Claude or OpenAI key. Supabase for auth and data, a sandbox for code, and one command to start it all.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Button asChild className="h-12 px-6 text-base">
              <Link to="/self-host">
                Read the setup guide <ArrowRight className="size-4" />
              </Link>
            </Button>
            <code className="rounded-md border bg-muted/40 px-3 py-1.5 font-mono text-sm">docker compose up --build</code>
          </div>
        </CardContent>
      </Card>
    </Section>
  );
}

const FAQ: [string, string][] = [
  [
    "What is Fulloop?",
    "Fulloop lets you practice a full tech interview loop with AI interviewers called Loopers. Each Looper specializes in one round: Poppy reviews your resume, Olive runs the tech screen, Chip runs the coding round and Cherry runs system design. Berry coaches you in Practice mode.",
  ],
  [
    "Is it free to try?",
    "Fulloop is open to run yourself: follow the self-host guide with your own Claude or OpenAI key and you only pay your model provider. Pricing for a hosted deployment depends on who runs it.",
  ],
  ["Is my resume private?", "Yes. Your resume and transcripts are stored only in your account and never shared. You can delete any interview, and its data with it, whenever you like."],
  ["Which AI models power the Loopers?", "Claude or OpenAI. API keys stay on the server and are never sent to your browser."],
  ["How is the score calculated?", "Each question has a score and a weight. Your overall score is the weighted average with a small penalty for hints. Each skill is scored separately, with evidence quoted from your answers."],
  ["What's the difference between Mock and Practice?", "Mock is realistic: no feedback until the end. Practice coaches you as you go, with feedback after every answer and more hints."],
  ["Which languages can I code in?", "Python, JavaScript, TypeScript, Java, C++ and Go. Your code runs in an isolated sandbox."],
  ["Can I run it on my own infrastructure?", "Yes. It runs locally with the Supabase CLI and Docker, or in the cloud on Railway with a hosted Supabase project. See the self-host guide."],
];

export function Faq() {
  return (
    <Section id="faq">
      <div className="mx-auto max-w-3xl">
        <SectionTitle eyebrow="FAQ" title="Questions, answered." />
        <Accordion type="single" collapsible className="mt-10">
          {FAQ.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="py-5 text-lg">{q}</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground md:text-[17px]">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="mt-8 text-center text-base text-muted-foreground">
          Can't find your answer?{" "}
          <a href={`mailto:${links.email}`} className="font-medium text-brand hover:underline">
            Email us
          </a>
        </p>
      </div>
    </Section>
  );
}

export function FinalCta({ startHref }: { startHref: string }) {
  const loopers = [personas.poppy, personas.olive, personas.chip, personas.cherry, personas.berry];
  return (
    <section className="border-t px-4 py-24 md:px-6 md:py-32">
      <Card className="mx-auto max-w-[1100px] overflow-hidden border-0 bg-foreground py-0 text-background shadow-none">
        <CardContent className="relative px-6 py-16 text-center md:px-12 md:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(var(--brand)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
          <div className="relative">
            <div className="mx-auto mb-8 flex w-fit -space-x-3">
              {loopers.map((p) => (
                <img key={p.key} src={p.src} alt={p.name} className="size-12 rounded-full border-2 border-foreground object-cover" width={48} height={48} loading="lazy" />
              ))}
            </div>
            <h2 className="text-5xl font-bold tracking-[-0.04em] md:text-7xl">
              Join the <span className="text-brand">Loop.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-background/70 md:text-xl">Practice every round of a real tech interview loop with AI Loopers.</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button asChild className="h-12 bg-background px-6 text-base text-foreground hover:bg-background/90">
                <Link to={startHref}>
                  Start practicing free <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 border-background/30 bg-transparent px-6 text-base text-background hover:bg-background/10 hover:text-background">
                <Link to="/self-host">Self-host it</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
