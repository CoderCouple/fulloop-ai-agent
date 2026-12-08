import { ArrowRight, Dumbbell } from "lucide-react";
import { Link } from "react-router";

import { useDrills } from "@/api/queries";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { formatScore, TYPE_LABEL } from "@/lib/format";

/** Home card: the three weakest topics, linking to Drills. */
export function WeakSpotsCard() {
  const { data, isLoading, error } = useDrills();
  const topics = data?.weakTopics.slice(0, 3) ?? [];
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dumbbell className="size-4 text-brand" /> Your weak spots
        </CardTitle>
        <CardDescription>Topics that cost you the most points</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" asChild>
            <Link to="/app/drills">
              Drills <ArrowRight />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-24" />
        ) : error || !topics.length ? (
          <p className="text-sm text-muted-foreground">Finish an interview and your weakest topics will show up here.</p>
        ) : (
          topics.map((t) => (
            <div key={`${t.interviewType}-${t.topic}`} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate font-medium">{t.topic}</span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {formatScore(t.avgScore)} · {TYPE_LABEL[t.interviewType]}
                </span>
              </div>
              <Progress value={t.avgScore * 10} className="h-1.5 [&>[data-slot=progress-indicator]]:bg-brand" aria-label={`${t.topic} average ${t.avgScore}`} />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
