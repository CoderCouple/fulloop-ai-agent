import { Github, Menu, Send } from "lucide-react";
import { type FormEvent } from "react";
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { Logo, personas } from "@/components/app/brand";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/features/auth/AuthProvider";
import { links } from "@/features/marketing/content";

const ROUNDS = [
  { href: "/#coding", title: "Coding", text: "Code, run tests and defend your approach.", looper: personas.chip },
  { href: "/#system-design", title: "System design", text: "Requirements to architecture and trade-offs.", looper: personas.cherry },
  { href: "/#resume-jd", title: "Resume & JD", text: "Deep dives on your own resume and the role.", looper: personas.olive },
];

const LINKS = [
  { href: "/#interviewers", label: "Loopers" },
  { href: "/#results", label: "Results" },
  { href: "/self-host", label: "Self-host", route: true },
  { href: "/#faq", label: "FAQ" },
];

function AuthButtons({ onNavigate, stacked }: { onNavigate?: () => void; stacked?: boolean }) {
  const { user } = useAuth();
  if (user)
    return (
      <Button asChild className="h-10 px-4 text-[15px]" onClick={onNavigate}>
        <Link to="/app">Open app</Link>
      </Button>
    );
  return (
    <>
      <Button variant={stacked ? "outline" : "ghost"} asChild className="h-10 px-4 text-[15px]" onClick={onNavigate}>
        <Link to="/login">Log in</Link>
      </Button>
      <Button asChild className="h-10 px-4 text-[15px]" onClick={onNavigate}>
        <Link to="/login?mode=signup">Get started</Link>
      </Button>
    </>
  );
}

export function MarketingLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  // On the home page, use in-page anchors; elsewhere, link back to the home page sections.
  const href = (h: string) => (pathname === "/" && h.startsWith("/#") ? h.slice(1) : h);
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center gap-8 px-4 md:px-6">
          <Link to="/" aria-label="Fulloop Interview home" className="shrink-0">
            <Logo />
          </Link>
          <NavigationMenu className="hidden lg:flex" viewport={false}>
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <NavigationMenuTrigger className="h-10 bg-transparent px-3 text-[15px] font-normal text-muted-foreground hover:text-foreground data-[state=open]:text-foreground">
                  Rounds
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[420px] gap-1 p-2">
                    {ROUNDS.map((r) => (
                      <li key={r.href}>
                        <NavigationMenuLink href={href(r.href)} className="flex-row items-center gap-3 rounded-md p-3">
                          <img src={r.looper.src} alt="" className="size-10 rounded-full object-cover" width={40} height={40} />
                          <span>
                            <span className="block text-[15px] font-medium">{r.title}</span>
                            <span className="block text-sm text-muted-foreground">{r.text}</span>
                          </span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              {LINKS.map((l) => (
                <NavigationMenuItem key={l.href}>
                  <NavigationMenuLink asChild className="px-3 py-2 text-[15px] text-muted-foreground hover:text-foreground">
                    {l.route ? <Link to={l.href}>{l.label}</Link> : <a href={href(l.href)}>{l.label}</a>}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <GitHubButton />
            <ThemeToggle />
            <AuthButtons />
          </div>
          <div className="ml-auto flex items-center gap-1 lg:hidden">
            <GitHubButton />
            <ThemeToggle />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetHeader>
                  <SheetTitle>
                    <Logo />
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 px-4" aria-label="Main">
                  <p className="px-3 pt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">Rounds</p>
                  {ROUNDS.map((r) => (
                    <a key={r.href} href={href(r.href)} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-2 text-base hover:bg-accent">
                      <img src={r.looper.src} alt="" className="size-7 rounded-full object-cover" width={28} height={28} />
                      {r.title}
                    </a>
                  ))}
                  <Separator className="my-2" />
                  {LINKS.map((l) =>
                    l.route ? (
                      <Link key={l.href} to={l.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-base hover:bg-accent">
                        {l.label}
                      </Link>
                    ) : (
                      <a key={l.href} href={href(l.href)} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-base hover:bg-accent">
                        {l.label}
                      </a>
                    ),
                  )}
                  <Separator className="my-2" />
                  <div className="flex flex-col gap-2">
                    <AuthButtons stacked onNavigate={() => setOpen(false)} />
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t bg-muted/30">
        <div className="mx-auto grid max-w-[1200px] gap-12 px-4 py-16 md:px-6 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.6fr]">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-xs text-base text-muted-foreground">AI interview practice. Every round of a real tech interview loop, with AI Loopers.</p>
            <div className="flex items-center gap-2">
              <SocialLink href={links.linkedin} label="LinkedIn" icon="/assets/marketing/social/LinkedInIcon.png" />
              <SocialLink href={links.x} label="X (Twitter)" icon="/assets/marketing/social/XIcon.png" invertLight />
              <SocialLink href={links.slack} label="Slack community" icon="/assets/marketing/social/slack.svg" />
              <Button asChild variant="outline" size="icon" className="size-10">
                <a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub repository (open source)">
                  <Github className="size-5" />
                </a>
              </Button>
            </div>
          </div>
          <FooterCol
            title="Product"
            items={[
              ...ROUNDS.map((r) => ({ label: r.title, href: href(r.href) })),
              { label: "Self-host", href: "/self-host", route: true },
            ]}
          />
          <FooterCol
            title="Resources"
            items={[
              { label: "FAQ", href: href("/#faq") },
              { label: "Docs", href: links.github, external: true },
              { label: "Contributing", href: links.contributing, external: true },
            ]}
          />
          <FooterCol
            title="Legal"
            items={[
              { label: "Privacy", href: "/privacy", route: true },
              { label: "Terms", href: "/terms", route: true },
              { label: "Contact", href: `mailto:${links.email}` },
            ]}
          />
          <LoopedIn />
        </div>
        <div className="border-t">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-6">
            <p>© 2026 Fulloop. Code under Apache-2.0; brand assets excluded.</p>
            <a href={links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground">
              <Github className="size-4" aria-hidden /> Open source on GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SocialLink({ href, label, icon, invertLight }: { href: string; label: string; icon: string; invertLight?: boolean }) {
  return (
    <Button asChild variant="outline" size="icon" className="size-10">
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
        <img src={icon} alt="" className={invertLight ? "size-5 object-contain invert dark:invert-0" : "size-5 object-contain"} width={20} height={20} />
      </a>
    </Button>
  );
}

function GitHubButton() {
  return (
    <Button asChild variant="ghost" size="icon" className="size-10">
      <a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="Fulloop on GitHub (open source)">
        <Github className="size-5" />
      </a>
    </Button>
  );
}

/** "Get Looped in": opens the visitor's mail app (no backend, nothing stored). */
function LoopedIn() {
  const [email, setEmail] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const body = encodeURIComponent(`Please keep me updated at ${email}.`);
    window.location.href = `mailto:${links.email}?subject=Keep%20me%20Looped%20in&body=${body}`;
  };
  return (
    <div>
      <p className="text-sm font-semibold">Get Looped in</p>
      <p className="mt-2 text-[15px] text-muted-foreground">Product updates and new rounds, straight to your inbox.</p>
      <form onSubmit={submit} className="mt-4 flex gap-2">
        <label htmlFor="looped-in-email" className="sr-only">
          Email address
        </label>
        <Input
          id="looped-in-email"
          type="email"
          required
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-10 bg-background"
        />
        <Button type="submit" className="h-10 gap-1.5">
          <Send className="size-4" aria-hidden /> Join
        </Button>
      </form>
    </div>
  );
}

function FooterCol({ title, items }: { title: string; items: { label: string; href: string; route?: boolean; external?: boolean }[] }) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-4 space-y-3 text-[15px] text-muted-foreground">
        {items.map((i) => (
          <li key={i.label}>
            {i.route ? (
              <Link to={i.href} className="hover:text-foreground">
                {i.label}
              </Link>
            ) : (
              <a href={i.href} className="hover:text-foreground" {...(i.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {i.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
