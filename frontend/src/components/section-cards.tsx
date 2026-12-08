import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import type { SessionSummary } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { computeDashboardStats } from "@/features/dashboard/stats";
import { formatScore, TYPE_LABEL } from "@/lib/format";

function Trend({ value, suffix = "" }: { value: number | null; suffix?: string }) {
  if (value == null) return null;
  const Icon = value > 0.05 ? TrendingUp : value < -0.05 ? TrendingDown : Minus;
  return (
    <Badge variant="outline">
      <Icon />
      {value > 0 ? "+" : ""}
      {value.toFixed(1)}
      {suffix}
    </Badge>
  );
}

/** dashboard-01 SectionCards, fed from the user's sessions. */
export function SectionCards({ sessions }: { sessions: SessionSummary[] }) {
  const st = computeDashboardStats(sessions);
  const weekDelta = st.thisWeek - st.lastWeek;
  return (
    <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-brand/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Interviews completed</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{st.completed}</CardTitle>
          <CardAction>{st.inProgress > 0 && <Badge variant="outline">{st.inProgress} in progress</Badge>}</CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 font-medium">Across every round</div>
          <div className="text-muted-foreground">Mock and practice sessions</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Average score</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {st.averageScore == null ? "—" : formatScore(st.averageScore)}
            <span className="text-base font-normal text-muted-foreground"> / 10</span>
          </CardTitle>
          <CardAction>
            <Trend value={st.scoreTrend} />
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {st.scoreTrend == null ? "Complete 6 interviews to see a trend" : st.scoreTrend >= 0 ? "Trending up" : "Trending down"}
          </div>
          <div className="text-muted-foreground">Last 3 interviews vs the 3 before</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Best round</CardDescription>
          <CardTitle className="text-2xl font-semibold @[250px]/card:text-3xl">{st.bestRound ? TYPE_LABEL[st.bestRound.type] : "—"}</CardTitle>
          <CardAction>{st.bestRound && <Badge variant="outline">{formatScore(st.bestRound.average)}</Badge>}</CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 font-medium">Highest average score</div>
          <div className="text-muted-foreground">Keep practicing your weaker rounds</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>This week</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{st.thisWeek}</CardTitle>
          <CardAction>
            <Trend value={st.thisWeek || st.lastWeek ? weekDelta : null} />
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 font-medium">Interviews started in 7 days</div>
          <div className="text-muted-foreground">{st.lastWeek} the week before</div>
        </CardFooter>
      </Card>
    </div>
  );
}
