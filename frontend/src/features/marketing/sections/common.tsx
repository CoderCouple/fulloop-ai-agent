import { Check, Copy, Play } from "lucide-react";
import { TypeIcon, type PersonaKey } from "@/components/app/brand";
import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function Section({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("scroll-mt-20 border-t px-4 py-20 md:px-6 md:py-28", className)}>
      <div className="mx-auto max-w-[1200px]">{children}</div>
    </section>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-3xl text-center")}>
      <Badge variant="secondary" className="rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand">
        {eyebrow}
      </Badge>
      <h2 className="mt-4 text-4xl font-bold leading-[1.08] tracking-[-0.03em] md:text-[56px]">{title}</h2>
      {subtitle && <p className="mt-5 text-lg leading-relaxed text-muted-foreground md:text-xl">{subtitle}</p>}
    </div>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-3.5 text-base md:text-[17px]">
      {items.map((t, i) => (
        <li key={i} className="flex gap-3">
          <Check className="mt-1 size-5 shrink-0 text-brand" aria-hidden />
          <span className="text-muted-foreground">{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** App-window chrome (three dots + title) around a mock. */
export function Window({ title, children, className, right }: { title: string; children: ReactNode; className?: string; right?: ReactNode }) {
  return (
    <Card className={cn("gap-0 overflow-hidden py-0 text-left shadow-[0_24px_70px_-30px_rgb(0_0_0/0.3)]", className)}>
      <div className="flex h-11 items-center gap-2 border-b px-4">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" aria-hidden />
        <span className="size-2.5 rounded-full bg-[#febc2e]" aria-hidden />
        <span className="size-2.5 rounded-full bg-[#28c840]" aria-hidden />
        <span className="ml-2 truncate text-sm text-muted-foreground">{title}</span>
        {right && <div className="ml-auto flex items-center gap-2">{right}</div>}
      </div>
      {children}
    </Card>
  );
}

export { TypeIcon };

export function Bubble({ who, children, avatar }: { who: "ai" | "you"; children: ReactNode; avatar?: PersonaKey }) {
  return (
    <div className={cn("flex items-end gap-2", who === "you" && "justify-end")}>
      {who === "ai" && avatar && <TypeIcon type={avatar} />}
      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed",
          who === "ai" ? "rounded-bl-sm border bg-background" : "rounded-br-sm bg-foreground text-background",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export interface DemoVideo {
  key: string;
  label: string;
  src: string;
  poster: string;
}

/** Self-hosted demo video in a dialog (preload none, poster first). */
export function VideoDialog({ title, description, videos, trigger }: { title: string; description: string; videos: DemoVideo[]; trigger?: ReactNode }) {
  const [current, setCurrent] = useState(videos[0]!.key);
  const video = videos.find((v) => v.key === current) ?? videos[0]!;
  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" className="h-11 gap-2 text-base">
            <Play className="size-4" aria-hidden /> Watch demo
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription className="text-base">{description}</DialogDescription>
        </DialogHeader>
        {videos.length > 1 && (
          <div role="tablist" aria-label="Demo videos" className="flex gap-2">
            {videos.map((v) => (
              <Button key={v.key} role="tab" aria-selected={v.key === current} size="sm" variant={v.key === current ? "default" : "outline"} onClick={() => setCurrent(v.key)}>
                {v.label}
              </Button>
            ))}
          </div>
        )}
        <video key={video.key} className="aspect-video w-full rounded-lg border bg-black" src={video.src} poster={video.poster} controls muted playsInline preload="none" autoPlay />
      </DialogContent>
    </Dialog>
  );
}

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      className={cn("size-8", className)}
      aria-label={copied ? "Copied" : "Copy to clipboard"}
      onClick={() => {
        void navigator.clipboard?.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check className="size-4 text-brand" /> : <Copy className="size-4" />}
    </Button>
  );
}

export function CodeSnippet({ code, label, className }: { code: string; label?: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-muted/40", className)}>
      <div className="flex items-center justify-between border-b px-4 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">{label ?? "shell"}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[14px] leading-6">
        <code>{code}</code>
      </pre>
    </div>
  );
}
