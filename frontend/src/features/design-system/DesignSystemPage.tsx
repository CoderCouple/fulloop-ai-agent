import { Bell, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { assets, Logo, Looper } from "@/components/app/brand";
import { ChatBubble } from "@/components/app/chat-bubble";
import { ChoiceCard, ChoiceCardGroup } from "@/components/app/choice-card";
import { CoachNoteCard } from "@/components/app/coach-note-card";
import { CodeBlock } from "@/components/app/code-block";
import { DimensionBar } from "@/components/app/dimension-bar";
import { EmptyState } from "@/components/app/empty-state";
import { FileDrop } from "@/components/app/file-drop";
import { InterviewTimer } from "@/components/app/interview-timer";
import { MetricCard } from "@/components/app/metric-card";
import { OutputPanel } from "@/components/app/output-panel";
import { PhaseStepper } from "@/components/app/phase-stepper";
import { ScorePill } from "@/components/app/score-pill";
import { ScoreRing } from "@/components/app/score-ring";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { TypingIndicator } from "@/components/app/typing-indicator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "sonner";

const TOKENS = [
  "background", "foreground", "card", "primary", "primary-foreground", "secondary", "muted", "muted-foreground",
  "accent", "accent-foreground", "destructive", "border", "ring", "success", "warning", "info",
  "score-1", "score-2", "score-3", "score-4", "score-5", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
];
const BRAND = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900"];
const TYPE_SCALE = [
  ["text-display", "Display — marketing hero"],
  ["text-h1", "Heading 1 — page titles"],
  ["text-h2", "Heading 2 — section titles"],
  ["text-h3", "Heading 3 — card titles"],
  ["text-body-lg", "Body large — marketing copy"],
  ["text-body", "Body — default text"],
  ["text-body-sm", "Body small — meta and captions"],
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-h2 border-b pb-2">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  const [type, setType] = useState("coding");
  return (
    <div className="mx-auto max-w-[1200px] space-y-12 p-4 md:p-8">
      <header className="flex items-center gap-4">
        <Logo />
        <span className="text-muted-foreground">Design system (dev only)</span>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      <Block title="Color tokens (shadcn variables, Fulloop theme)">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {TOKENS.map((t) => (
            <div key={t} className="overflow-hidden rounded-lg border">
              <div className="h-12" style={{ background: `var(--${t})` }} />
              <p className="px-2 py-1 font-mono text-xs">--{t}</p>
            </div>
          ))}
        </div>
        <div className="flex overflow-hidden rounded-lg border">
          {BRAND.map((s) => (
            <div key={s} className="flex-1">
              <div className="h-10" style={{ background: `var(--color-brand-${s})` }} />
              <p className="py-1 text-center font-mono text-[10px]">{s}</p>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Typography (Poppins)">
        <div className="space-y-3">
          {TYPE_SCALE.map(([cls, label]) => (
            <p key={cls} className={cls}>
              {label} <span className="font-mono text-xs text-muted-foreground">.{cls}</span>
            </p>
          ))}
          <p className="font-mono text-sm">Mono — const answer = 42;</p>
        </div>
      </Block>

      <Block title="Brand assets (borrowed)">
        <div className="flex flex-wrap items-end gap-6">
          {(Object.keys(assets.loopers) as (keyof typeof assets.loopers)[]).map((l) => (
            <figure key={l} className="text-center">
              <Looper name={l} className="size-20" />
              <figcaption className="text-xs text-muted-foreground">{l}</figcaption>
            </figure>
          ))}
          {Object.entries(assets.icons).map(([k, src]) => (
            <figure key={k} className="text-center">
              <img src={src} alt="" className="size-14 object-contain" />
              <figcaption className="text-xs text-muted-foreground">{k}</figcaption>
            </figure>
          ))}
        </div>
      </Block>

      <Block title="shadcn/ui components">
        <div className="flex flex-wrap gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button variant="destructive">Destructive</Button>
          <Button size="sm">
            <Plus /> Small
          </Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Notifications">
            <Bell />
          </Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Kbd>⌘</Kbd>
          <Kbd>Enter</Kbd>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="ds-input">Input</Label>
            <Input id="ds-input" placeholder="Placeholder" />
            <Input placeholder="Invalid" aria-invalid />
          </div>
          <div className="space-y-2">
            <Label>Select</Label>
            <Select defaultValue="mid">
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="junior">Junior</SelectItem>
                <SelectItem value="mid">Mid</SelectItem>
                <SelectItem value="senior">Senior</SelectItem>
              </SelectContent>
            </Select>
            <ToggleGroup type="single" variant="outline" defaultValue="mock">
              <ToggleGroupItem value="mock">Mock</ToggleGroupItem>
              <ToggleGroupItem value="practice">Practice</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Checkbox id="ds-c" defaultChecked /> <Label htmlFor="ds-c">Checkbox</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="ds-s" defaultChecked /> <Label htmlFor="ds-s">Switch</Label>
            </div>
            <Slider defaultValue={[45]} max={120} aria-label="Slider" />
            <Progress value={60} aria-label="Progress" />
          </div>
        </div>
        <Textarea placeholder="Textarea" />
        <div className="grid gap-4 md:grid-cols-2">
          <Alert>
            <Bell />
            <AlertTitle>Alert</AlertTitle>
            <AlertDescription>Neutral alert description.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>Destructive alert</AlertTitle>
            <AlertDescription>Something went wrong.</AlertDescription>
          </Alert>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Card</CardTitle>
              <CardDescription>With header and content</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>SK</AvatarFallback>
              </Avatar>
              <Skeleton className="h-4 flex-1" />
            </CardContent>
          </Card>
          <Tabs defaultValue="a">
            <TabsList>
              <TabsTrigger value="a">Overview</TabsTrigger>
              <TabsTrigger value="b">Questions</TabsTrigger>
            </TabsList>
            <TabsContent value="a" className="pt-2">
              Tab content A
            </TabsContent>
            <TabsContent value="b" className="pt-2">
              Tab content B
            </TabsContent>
          </Tabs>
        </div>
        <Accordion type="single" collapsible>
          <AccordionItem value="1">
            <AccordionTrigger>Accordion item</AccordionTrigger>
            <AccordionContent>Accordion content.</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Button variant="outline" onClick={() => toast.success("Toast (sonner)")}>
          Show toast
        </Button>
      </Block>

      <Block title="Custom components">
        <div className="flex flex-wrap items-center gap-6">
          <ScoreRing score={7.4} />
          <ScoreRing score={3.2} size={100} label="Resume" />
          <div className="flex gap-2">
            {[2, 4.5, 6, 7.5, 9].map((s) => (
              <ScorePill key={s} score={s} />
            ))}
          </div>
          <InterviewTimer elapsedS={600} limitS={2700} running={false} />
          <InterviewTimer elapsedS={2600} limitS={2700} running={false} />
          <TypingIndicator />
        </div>
        <PhaseStepper phase="coding" />
        <div className="space-y-2">
          <DimensionBar name="problemSolving" score={8.2} feedback="Clear decomposition and optimal approach." evidence={["Identified the sliding window quickly"]} />
          <DimensionBar name="communication" score={5.1} feedback="Explain trade-offs before coding." />
        </div>
        <ChoiceCardGroup value={type} onValueChange={setType} className="sm:grid-cols-3" aria-label="Example choice cards">
          <ChoiceCard value="coding" title="Coding" description="Live editor" image={assets.icons.coding} />
          <ChoiceCard value="system_design" title="System design" description="Trade-offs" image={assets.icons.system_design} />
          <ChoiceCard value="resume_jd" title="Resume & JD" description="Your experience" image={assets.icons.resume_jd} />
        </ChoiceCardGroup>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border bg-background p-4">
            <ChatBubble role="interviewer" content={"Let's start. **Two Sum**: given `nums` and `target`, return indices.\n\n```python\ndef two_sum(nums, target):\n    ...\n```"} />
            <ChatBubble role="candidate" content="I'd use a hash map from value to index — O(n) time." />
            <ChatBubble role="candidate" content="[Candidate requests a hint]" />
            <ChatBubble role="interviewer" content="" streaming />
          </div>
          <CoachNoteCard note={{ questionId: "q1", score: 6.5, covered: ["Hash map approach"], gaps: ["Didn't discuss duplicates"], tip: "State complexity before coding." }} />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard icon={assets.metrics.bugs} label="Bugs found" value={2} />
          <MetricCard icon={assets.metrics.time} label="Duration" value="38 min" />
          <MetricCard icon={assets.metrics.difficulty} label="Hints" value={1} />
          <MetricCard icon={assets.metrics.complexity} label="Complexity" value="O(n)" />
        </div>
        <CodeBlock code={"function add(a: number, b: number) {\n  return a + b;\n}"} language="typescript" />
        <div className="h-48 overflow-hidden rounded-lg border">
          <OutputPanel result={{ stdout: "All 5 tests passed\n", stderr: "", exitCode: 0, timeMs: 42, timedOut: false }} />
        </div>
        <FileDrop onFile={() => {}} />
        <EmptyState title="Empty state" description="With a Looper mascot and an action." action={<Button>Action</Button>} />
      </Block>
    </div>
  );
}
