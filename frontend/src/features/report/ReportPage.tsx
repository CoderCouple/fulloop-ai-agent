import { CheckCircle2, CircleAlert, Download, GraduationCap, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { downloadExport, useCompanies, useSession } from "@/api/queries";
import type { ResumeAnalysis, SessionDetail, SolutionInfo } from "@/api/types";
import { assets } from "@/components/app/brand";
import { ChatBubble } from "@/components/app/chat-bubble";
import { CodeBlock } from "@/components/app/code-block";
import { DimensionBar } from "@/components/app/dimension-bar";
import { EmptyState } from "@/components/app/empty-state";
import { FullPageSpinner } from "@/components/app/full-page-spinner";
import { MarkdownContent } from "@/components/app/markdown";
import { MetricCard } from "@/components/app/metric-card";
import { ScorePill } from "@/components/app/score-pill";
import { ScoreRing } from "@/components/app/score-ring";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { StarChips } from "@/components/app/star-chips";
import { FollowUpTimeline } from "./FollowUpTimeline";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VerdictBadge } from "@/features/shared/session-ui";
import { formatCost, formatDate, LEVEL_LABEL, TYPE_LABEL } from "@/lib/format";

export default function ReportPage() {
  const { id = "" } = useParams();
  const { data: session, isLoading, error } = useSession(id);
  if (isLoading) return <FullPageSpinner label="Loading report…" />;
  if (error || !session)
    return (
      <Alert variant="destructive">
        <AlertDescription>{error?.message ?? "Report not found."}</AlertDescription>
      </Alert>
    );
  if (!session.report)
    return (
      <EmptyState
        title="No report yet"
        description={session.status === "grading" ? "Your interview is still being graded." : "Finish the interview to get your scorecard."}
        action={
          <Button asChild>
            <Link to={`/app/interview/${session.id}`}>Go to interview</Link>
          </Button>
        }
      />
    );
  return <Report session={session} />;
}

function Report({ session }: { session: SessionDetail }) {
  const report = session.report!;
  const [exporting, setExporting] = useState(false);
  const { data: companies } = useCompanies();
  const company = session.companyId ? companies?.find((c) => c.id === session.companyId) : undefined;
  const coding = report.coding;
  const hints = report.questionWiseScores.reduce((a, q) => a + q.hintsUsed, 0);
  const duration =
    session.startedAt && session.endedAt
      ? Math.round((new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime()) / 60000)
      : null;

  const onExport = async () => {
    setExporting(true);
    try {
      await downloadExport(session.id);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-6 md:flex-row">
          <ScoreRing score={report.overallScore} />
          <div className="flex-1 space-y-2 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <VerdictBadge verdict={report.verdict} className="text-sm" />
              <Badge variant="outline">{TYPE_LABEL[session.interviewType]}</Badge>
              <Badge variant="outline">{LEVEL_LABEL[session.level]}</Badge>
              <Badge variant="outline">{session.mode === "mock" ? "Mock" : "Practice"}</Badge>
              {company && (
                <Badge variant="secondary" title={company.disclaimer}>
                  {company.name} format
                </Badge>
              )}
            </div>
            <h2 className="text-h2">{session.role}</h2>
            <p className="text-body-sm text-muted-foreground">
              {formatDate(session.createdAt)} · {session.provider} / {session.model}
              {session.costUsd != null && ` · ${formatCost(session.costUsd)}`}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
            <Button variant="outline" onClick={onExport} disabled={exporting}>
              {exporting ? <Loader2 className="animate-spin" /> : <Download />} Export .md
            </Button>
            <Button asChild>
              <Link to={`/app/new?type=${session.interviewType}&level=${session.level}&mode=${session.mode}${session.language ? `&language=${session.language}` : ""}`}>
                <RotateCcw /> Practice again
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview">
        <TabsList className="flex h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="questions">Questions</TabsTrigger>
          {coding && <TabsTrigger value="solution">Solution</TabsTrigger>}
          {session.resumeAnalysis && <TabsTrigger value="resume">Resume</TabsTrigger>}
          <TabsTrigger value="transcript">Transcript</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{report.summary}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricCard icon={assets.metrics.tier} label="Questions" value={report.questionWiseScores.length} />
            <MetricCard icon={assets.metrics.difficulty} label="Hints used" value={coding?.hintsNeeded ?? hints} />
            {coding ? (
              <MetricCard icon={assets.metrics.bugs} label="Bugs found" value={coding.bugsFound} />
            ) : (
              <MetricCard icon={assets.metrics.efficiency} label="Mode" value={session.mode === "mock" ? "Mock" : "Practice"} />
            )}
            <MetricCard icon={assets.metrics.time} label="Duration" value={duration != null ? `${duration} min` : "—"} />
          </div>

          <section className="space-y-2" aria-labelledby="dims">
            <h3 id="dims" className="text-h3">
              Skill areas
            </h3>
            {report.dimensions.map((d) => (
              <DimensionBar key={d.name} name={d.name} score={d.score} feedback={d.feedback} evidence={d.evidence} />
            ))}
          </section>

          {report.customMetrics.length > 0 && (
            <section className="space-y-2" aria-labelledby="custom">
              <h3 id="custom" className="text-h3">
                Job-specific skills
              </h3>
              {report.customMetrics.map((d) => (
                <DimensionBar key={d.name} name={d.name} score={d.score} feedback={d.feedback} evidence={d.evidence} />
              ))}
            </section>
          )}

          {coding?.codeQuality && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src={assets.metrics.complexity} alt="" className="size-6" /> Code quality
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>{coding.codeQuality}</p>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <ProsCons title="What went well" items={report.positives} positive />
            <ProsCons title="What to improve" items={report.negatives} />
          </div>

          {report.studyPlan.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="size-5 text-brand" /> Study plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3">
                  {report.studyPlan.map((s, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-medium">{s.topic}</p>
                        <p className="text-body-sm text-muted-foreground">{s.why}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="questions" className="mt-4">
          <Accordion type="multiple" className="space-y-2">
            {report.questionWiseScores.map((q, i) => (
              <AccordionItem key={q.questionId} value={q.questionId} className="rounded-lg border bg-card px-4 last:border-b">
                <AccordionTrigger className="gap-3 hover:no-underline">
                  <span className="flex flex-1 items-center gap-3 text-left">
                    <ScorePill score={q.score} size="sm" />
                    <span className="font-medium">
                      {i + 1}. {q.title}
                    </span>
                  </span>
                  <span className="hidden gap-2 sm:flex">
                    <Badge variant="secondary">weight ×{q.significanceFactor}</Badge>
                    {q.hintsUsed > 0 && <Badge variant="secondary">{q.hintsUsed} hint{q.hintsUsed > 1 ? "s" : ""}</Badge>}
                    {!!q.followUps?.length && (
                      <Badge variant="secondary">
                        {q.followUps.length} follow-up{q.followUps.length > 1 ? "s" : ""}
                      </Badge>
                    )}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  {q.star && (
                    <div className="rounded-md border p-3">
                      <p className="mb-2 text-sm font-semibold">STAR structure</p>
                      <StarChips star={q.star} />
                    </div>
                  )}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-success">
                        <CheckCircle2 className="size-4" /> Went well
                      </p>
                      <p className="text-muted-foreground">{q.whatWentWell}</p>
                    </div>
                    <div>
                      <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-warning">
                        <CircleAlert className="size-4" /> To improve
                      </p>
                      <p className="text-muted-foreground">{q.whatToImprove}</p>
                    </div>
                  </div>
                  <div className="rounded-md bg-muted p-3">
                    <p className="mb-1 text-sm font-semibold">Strong answer outline</p>
                    <MarkdownContent content={q.modelAnswerOutline} />
                  </div>
                  {!!q.followUps?.length && <FollowUpTimeline items={q.followUps} />}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>

        {coding && (
          <TabsContent value="solution" className="mt-4 space-y-6">
            {coding.yourSolution && <SolutionCard s={coding.yourSolution} label="Your solution" />}
            {coding.otherSolutions.map((s, i) => (
              <SolutionCard key={i} s={s} label={`Ideal solution ${i + 1}`} />
            ))}
          </TabsContent>
        )}

        {session.resumeAnalysis && (
          <TabsContent value="resume" className="mt-4">
            <ResumeTab analysis={session.resumeAnalysis} />
          </TabsContent>
        )}

        <TabsContent value="transcript" className="mt-4">
          <Card>
            <CardContent className="space-y-4">
              {session.messages.map((m) => (
                <ChatBubble
                  key={m.id}
                  role={m.role === "assistant" ? "interviewer" : "candidate"}
                  content={m.content}
                  timestamp={new Date(m.createdAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                />
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProsCons({ title, items, positive }: { title: string; items: string[]; positive?: boolean }) {
  const Icon = positive ? CheckCircle2 : CircleAlert;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length ? (
          <ul className="space-y-2">
            {items.map((p, i) => (
              <li key={i} className="flex gap-2">
                <Icon className={positive ? "mt-0.5 size-4 shrink-0 text-success" : "mt-0.5 size-4 shrink-0 text-warning"} aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Nothing noted.</p>
        )}
      </CardContent>
    </Card>
  );
}

function SolutionCard({ s, label }: { s: SolutionInfo; label: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-h3">{s.title}</CardTitle>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge variant="outline">Time {s.timeComplexity}</Badge>
          <Badge variant="outline">Space {s.spaceComplexity}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground">{s.approach}</p>
        <CodeBlock code={s.code} language={s.language} />
        <div className="grid gap-4 md:grid-cols-2">
          <ProsCons title="Pros" items={s.pros} positive />
          <ProsCons title="Cons" items={s.cons} />
        </div>
      </CardContent>
    </Card>
  );
}

function ResumeTab({ analysis }: { analysis: ResumeAnalysis }) {
  const sections = [
    ["Relevance to the job", analysis.relevanceToJd],
    ["Work experience", analysis.workExperience],
    ["Education", analysis.education],
    ["Certifications", analysis.certifications],
  ] as const;
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-center gap-6 sm:flex-row">
          <ScoreRing score={analysis.overall.score} label="Resume" size={110} />
          <p className="flex-1">{analysis.overall.summary}</p>
        </CardContent>
      </Card>
      <div className="grid gap-3 md:grid-cols-2">
        {sections.map(
          ([title, sec]) =>
            sec && (
              <Card key={title} className="gap-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>{title}</CardTitle>
                  <ScorePill score={sec.score} />
                </CardHeader>
                <CardContent>
                  <p className="text-body-sm text-muted-foreground">{sec.summary}</p>
                </CardContent>
              </Card>
            ),
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <ProsCons title="Strengths" items={analysis.positives} positive />
        <ProsCons title="Gaps" items={analysis.negatives} />
      </div>
      {analysis.details.topSkills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top skills found</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {analysis.details.topSkills.map((s) => (
              <Badge key={s} variant="secondary">
                {s}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
