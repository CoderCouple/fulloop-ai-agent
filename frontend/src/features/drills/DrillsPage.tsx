import { Clock, Dumbbell, Loader2, Play, Target } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toastApiError } from "@/lib/provider-errors";

import { useCreateSession, useDrills } from "@/api/queries";
import type { DrillSuggestion, SessionCreate } from "@/api/types";
import { EmptyState } from "@/components/app/empty-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatScore, LEVEL_LABEL, TYPE_LABEL } from "@/lib/format";
import { loadPrefs } from "@/lib/prefs";

/** Session body for a drill: practice mode, everything else from the suggestion. */
export function drillToSession(d: DrillSuggestion): SessionCreate {
  const prefs = loadPrefs();
  return {
    interviewType: d.interviewType,
    mode: "practice",
    level: d.level,
    focus: d.focus || null,
    numQuestions: d.numQuestions,
    timeLimitMin: d.timeLimitMin,
    language: d.interviewType === "coding" ? "python" : null,
    questionId: d.interviewType === "coding" ? d.questionId : null,
    provider: prefs.provider,
    model: prefs.model,
  };
}

export default function DrillsPage() {
  const { data, isLoading, error } = useDrills();
  const create = useCreateSession();
  const navigate = useNavigate();
  const [starting, setStarting] = useState<string | null>(null);

  const start = async (d: DrillSuggestion) => {
    setStarting(d.title);
    try {
      const created = await create.mutateAsync(drillToSession(d));
      navigate(`/app/interview/${created.id}?autostart=1`);
    } catch (e) {
      toastApiError(e, "Could not start the drill", navigate);
      setStarting(null);
    }
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Drills</h1>
        <p className="text-muted-foreground">Short practice rounds that target the topics costing you the most points.</p>
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}
      {isLoading ? (
        <div className="grid gap-4 @3xl/main:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : !data || (!data.weakTopics.length && !data.suggestions.length) ? (
        <EmptyState
          title="No drills yet"
          description="Finish an interview and we'll find the topics worth drilling."
          action={
            <Button asChild>
              <Link to="/app/new">Start an interview</Link>
            </Button>
          }
        />
      ) : (
        <>
          <section aria-labelledby="suggested" className="space-y-3">
            <h2 id="suggested" className="text-lg font-semibold">
              Suggested drills
            </h2>
            <div className="grid gap-4 @3xl/main:grid-cols-2 @6xl/main:grid-cols-3">
              {data.suggestions.map((d) => (
                <Card key={d.title} className="@container/card">
                  <CardHeader>
                    <CardDescription>{TYPE_LABEL[d.interviewType]}</CardDescription>
                    <CardTitle className="text-lg">{d.title}</CardTitle>
                    <CardAction>
                      <Badge variant="outline">{LEVEL_LABEL[d.level]}</Badge>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">{d.reason}</CardContent>
                  <CardFooter className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Target className="size-3.5" /> {d.numQuestions} question{d.numQuestions === 1 ? "" : "s"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3.5" /> {d.timeLimitMin} min
                      </span>
                    </span>
                    <Button size="sm" onClick={() => void start(d)} disabled={!!starting}>
                      {starting === d.title ? <Loader2 className="animate-spin" /> : <Play />} Start drill
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>

          {!!data.weakTopics.length && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Dumbbell className="size-4 text-brand" /> Weak topics
                </CardTitle>
                <CardDescription>Average score on each topic across your completed interviews (lower is weaker).</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-hidden rounded-lg border">
                  <Table>
                    <TableHeader className="bg-muted">
                      <TableRow>
                        <TableHead>Topic</TableHead>
                        <TableHead className="hidden md:table-cell">Round</TableHead>
                        <TableHead className="w-[40%]">Average</TableHead>
                        <TableHead className="hidden text-right sm:table-cell">Seen</TableHead>
                        <TableHead className="hidden text-right lg:table-cell">Last seen</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.weakTopics.map((t) => (
                        <TableRow key={`${t.interviewType}-${t.topic}`}>
                          <TableCell>
                            <div className="font-medium">{t.topic}</div>
                            {t.dimension && <div className="text-xs text-muted-foreground">{t.dimension}</div>}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <Badge variant="outline">{TYPE_LABEL[t.interviewType]}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Progress value={t.avgScore * 10} className="h-1.5 [&>[data-slot=progress-indicator]]:bg-brand" aria-label={`${t.topic} average ${t.avgScore}`} />
                              <span className="w-8 shrink-0 text-right tabular-nums">{formatScore(t.avgScore)}</span>
                            </div>
                          </TableCell>
                          <TableCell className="hidden text-right tabular-nums sm:table-cell">{t.occurrences}×</TableCell>
                          <TableCell className="hidden text-right text-muted-foreground lg:table-cell">{formatDate(t.lastSeen)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
