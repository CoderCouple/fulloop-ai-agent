import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import type { InterviewType, SessionSummary } from "@/api/types";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { TYPE_LABEL } from "@/lib/format";

const config = {
  coding: { label: TYPE_LABEL.coding, color: "var(--chart-1)" },
  system_design: { label: TYPE_LABEL.system_design, color: "var(--chart-2)" },
  resume_jd: { label: TYPE_LABEL.resume_jd, color: "var(--chart-3)" },
} satisfies ChartConfig;

/** Score over time, one line per interview type (completed sessions only). */
export function ScoreTrendChart({ sessions, className }: { sessions: SessionSummary[]; className?: string }) {
  const done = sessions
    .filter((s) => s.status === "completed" && s.overallScore != null)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const data = done.map((s, i) => ({
    idx: i + 1,
    date: new Date(s.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    [s.interviewType]: s.overallScore,
  }));
  const types = (Object.keys(config) as InterviewType[]).filter((t) => done.some((s) => s.interviewType === t));
  return (
    <ChartContainer config={config} className={className}>
      <LineChart data={data} margin={{ left: -16, right: 8, top: 8 }} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} />
        <YAxis domain={[0, 10]} tickCount={6} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        {types.map((t) => (
          <Line key={t} dataKey={t} type="monotone" stroke={`var(--color-${t})`} strokeWidth={2} dot={{ r: 3 }} connectNulls />
        ))}
      </LineChart>
    </ChartContainer>
  );
}
