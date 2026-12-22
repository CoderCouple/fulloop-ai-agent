import { Bot, Cpu, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { useAdminCosts, useMe } from "@/api/queries";
import type { AdminCosts } from "@/api/types";
import { EmptyState } from "@/components/app/empty-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ApiError } from "@/lib/api";
import { formatRelative } from "@/lib/format";

const RANGES = [7, 30, 90] as const;
type Range = (typeof RANGES)[number];

const chartConfig = {
  costUsd: { label: "Spend", color: "var(--brand)" },
} satisfies ChartConfig;

/** Dollars with enough precision for small per-session costs. */
function formatUsd(v: number): string {
  if (v === 0) return "$0.00";
  return v < 0.01 ? `$${v.toFixed(4)}` : `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const tokens = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const agentLabel = (a: string) => a.charAt(0).toUpperCase() + a.slice(1).replaceAll("_", " ");
const shortDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

export default function AdminPage() {
  const { data: me, isLoading: meLoading } = useMe();
  const [days, setDays] = useState<Range>(30);
  const { data, isLoading, error } = useAdminCosts(days, !!me?.isAdmin);
  const forbidden = (me && !me.isAdmin) || (error instanceof ApiError && error.status === 403);

  if (forbidden) {
    return (
      <EmptyState
        title="Not available"
        description="The cost dashboard is only available to administrators of this server."
        action={
          <Button asChild variant="outline">
            <Link to="/app">Back to home</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Admin</h1>
          <p className="text-muted-foreground">Model spend across every user, by day, model, agent and user.</p>
        </div>
        <ToggleGroup
          type="single"
          value={String(days)}
          onValueChange={(v) => v && setDays(Number(v) as Range)}
          variant="outline"
          aria-label="Date range"
          className="*:data-[slot=toggle-group-item]:!px-4"
        >
          {RANGES.map((r) => (
            <ToggleGroupItem key={r} value={String(r)} aria-label={`Last ${r} days`}>
              {r} days
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}
      {meLoading || isLoading ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
            {[0, 1, 2, 3].map((k) => (
              <Skeleton key={k} className="h-32 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : !data ? null : data.totals.sessions === 0 ? (
        <EmptyState title="No usage yet" description={`No interviews were created in the last ${days} days.`} />
      ) : (
        <Dashboard data={data} />
      )}
    </div>
  );
}

function Kpi({ label, value, note }: { label: string; value: ReactNode; note: string }) {
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{value}</CardTitle>
      </CardHeader>
      <CardFooter className="text-sm text-muted-foreground">{note}</CardFooter>
    </Card>
  );
}

function TableCard({ icon, title, description, children }: { icon: ReactNode; title: string; description: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon} {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border">
          <Table>{children}</Table>
        </div>
      </CardContent>
    </Card>
  );
}

function Dashboard({ data }: { data: AdminCosts }) {
  const t = data.totals;
  return (
    <>
      <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-brand/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
        <Kpi label="Total spend" value={formatUsd(t.costUsd)} note={`${tokens.format(t.inputTokens)} in · ${tokens.format(t.outputTokens)} out tokens`} />
        <Kpi label="Sessions" value={t.sessions.toLocaleString()} note={`Created in the last ${data.days} days`} />
        <Kpi label="Active users" value={t.activeUsers.toLocaleString()} note="Created at least one interview" />
        <Kpi label="Avg cost per session" value={formatUsd(t.costUsd / t.sessions)} note="Total spend ÷ sessions" />
      </div>

      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Daily spend</CardTitle>
          <CardDescription>Estimated model cost of the interviews created each day (UTC)</CardDescription>
        </CardHeader>
        <CardContent className="px-2 sm:px-6">
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full" aria-label="Daily spend chart">
            <BarChart data={data.daily} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} tickFormatter={shortDay} />
              <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => formatUsd(v)} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(v) => shortDay(String(v))}
                    formatter={(v, _n, item) => `${formatUsd(Number(v))} · ${(item.payload as { sessions: number }).sessions} sessions`}
                  />
                }
              />
              <Bar dataKey="costUsd" fill="var(--color-costUsd)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 @5xl/main:grid-cols-2">
        <TableCard icon={<Cpu className="size-4 text-brand" />} title="By model" description="Session cost by the model the interview ran on.">
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Model</TableHead>
              <TableHead className="text-right">Spend</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Sessions</TableHead>
              <TableHead className="hidden text-right md:table-cell">Calls</TableHead>
              <TableHead className="hidden text-right lg:table-cell">Tokens in / out</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.byModel.map((m) => (
              <TableRow key={`${m.provider}/${m.model}`}>
                <TableCell>
                  <div className="font-medium">{m.model}</div>
                  <div className="text-xs text-muted-foreground">{m.provider}</div>
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatUsd(m.costUsd)}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{m.sessions}</TableCell>
                <TableCell className="hidden text-right tabular-nums md:table-cell">{m.calls}</TableCell>
                <TableCell className="hidden text-right tabular-nums text-muted-foreground lg:table-cell">
                  {tokens.format(m.inputTokens)} / {tokens.format(m.outputTokens)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </TableCard>

        <TableCard icon={<Bot className="size-4 text-brand" />} title="By agent" description="Estimated from each agent's tokens at the session model's price.">
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>Agent</TableHead>
              <TableHead className="text-right">Est. spend</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Calls</TableHead>
              <TableHead className="hidden text-right lg:table-cell">Tokens in / out</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.byAgent.map((a) => (
              <TableRow key={a.agent}>
                <TableCell className="font-medium">
                  {agentLabel(a.agent)}
                  {a.errors > 0 && (
                    <Badge variant="outline" className="ml-2 text-destructive">
                      {a.errors} error{a.errors === 1 ? "" : "s"}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatUsd(a.costUsd)}</TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{a.calls}</TableCell>
                <TableCell className="hidden text-right tabular-nums text-muted-foreground lg:table-cell">
                  {tokens.format(a.inputTokens)} / {tokens.format(a.outputTokens)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </TableCard>
      </div>

      <TableCard icon={<Users className="size-4 text-brand" />} title="Top users" description="The 50 users with the highest spend in this range.">
        <TableHeader className="bg-muted">
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead className="text-right">Spend</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Sessions</TableHead>
            <TableHead className="hidden text-right md:table-cell">Tokens in / out</TableHead>
            <TableHead className="hidden text-right lg:table-cell">Last active</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.topUsers.map((u) => (
            <TableRow key={u.userId}>
              <TableCell>
                <div className="font-medium">{u.email ?? <span className="font-mono text-xs">{u.userId}</span>}</div>
                {u.email && <div className="font-mono text-xs text-muted-foreground">{u.userId}</div>}
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatUsd(u.costUsd)}</TableCell>
              <TableCell className="hidden text-right tabular-nums sm:table-cell">{u.sessions}</TableCell>
              <TableCell className="hidden text-right tabular-nums text-muted-foreground md:table-cell">
                {tokens.format(u.inputTokens)} / {tokens.format(u.outputTokens)}
              </TableCell>
              <TableCell className="hidden text-right text-muted-foreground lg:table-cell">{formatRelative(u.lastActiveAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableCard>
    </>
  );
}
