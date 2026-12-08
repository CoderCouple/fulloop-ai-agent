import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import type { SessionSummary } from "@/api/types";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { scoreSeries } from "@/features/dashboard/stats";

const chartConfig = {
  score: { label: "Average score", color: "var(--brand)" },
} satisfies ChartConfig;

const RANGES = { "90d": { days: 90, label: "Last 3 months" }, "30d": { days: 30, label: "Last 30 days" }, "7d": { days: 7, label: "Last 7 days" } };
type Range = keyof typeof RANGES;

/** dashboard-01 ChartAreaInteractive: average score per day. */
export function ChartAreaInteractive({ sessions }: { sessions: SessionSummary[] }) {
  const [range, setRange] = useState<Range>("90d");
  const data = useMemo(() => scoreSeries(sessions, RANGES[range].days), [sessions, range]);
  const fmt = (v: string) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Score over time</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">Average overall score per day, completed interviews</span>
          <span className="@[540px]/card:hidden">{RANGES[range].label}</span>
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            value={range}
            onValueChange={(v) => v && setRange(v as Range)}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
          >
            {(Object.keys(RANGES) as Range[]).map((r) => (
              <ToggleGroupItem key={r} value={r}>
                {RANGES[r].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Select value={range} onValueChange={(v) => setRange(v as Range)}>
            <SelectTrigger className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden" size="sm" aria-label="Select a range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {(Object.keys(RANGES) as Range[]).map((r) => (
                <SelectItem key={r} value={r} className="rounded-lg">
                  {RANGES[r].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {data.length ? (
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="fillScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-score)" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="var(--color-score)" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} tickFormatter={fmt} />
              <YAxis domain={[0, 10]} tickCount={6} tickLine={false} axisLine={false} width={28} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={(v) => fmt(String(v))} indicator="dot" />} />
              <Area dataKey="score" type="monotone" fill="url(#fillScore)" stroke="var(--color-score)" strokeWidth={2} />
            </AreaChart>
          </ChartContainer>
        ) : (
          <div className="flex h-[250px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            No completed interviews in this range yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
