import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { useCompanies, usePresets, useSessions } from "@/api/queries";
import type { SessionSummary } from "@/api/types";
import { EmptyState } from "@/components/app/empty-state";
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { SessionsDataTable } from "@/components/data-table";
import { SectionCards } from "@/components/section-cards";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/AuthProvider";
import { WeakSpotsCard } from "@/features/drills/WeakSpotsCard";
import { ConnectProviderNudge } from "@/features/settings/ConnectProviderNudge";
import { DeleteSessionDialog } from "@/features/shared/DeleteSessionDialog";

/** dashboard-01 composition: section cards, interactive chart, data table. */
export default function AppHomePage() {
  const { user } = useAuth();
  const { data: sessions, isLoading, error } = useSessions();
  const { data: presets } = usePresets();
  const { data: companies } = useCompanies();
  const [toDelete, setToDelete] = useState<SessionSummary | null>(null);
  const name = user?.email?.split("@")[0];

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{name ? `Welcome back, ${name}` : "Welcome back"}</h1>
          <p className="text-muted-foreground">Here's how your interview practice is going.</p>
        </div>
        <Button asChild>
          <Link to="/app/new">
            <Plus /> New interview
          </Link>
        </Button>
      </div>

      <ConnectProviderNudge />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : sessions?.length ? (
        <>
          <SectionCards sessions={sessions} />
          <div className="grid gap-4 md:gap-6 @5xl/main:grid-cols-[2fr_1fr]">
            <ChartAreaInteractive sessions={sessions} />
            <WeakSpotsCard />
          </div>
          <section aria-labelledby="recent" className="space-y-3">
            <h2 id="recent" className="text-lg font-semibold">
              Recent interviews
            </h2>
            <SessionsDataTable data={sessions} presets={presets} companies={companies} onDelete={setToDelete} toolbar="compact" pageSize={5} />
          </section>
        </>
      ) : (
        <EmptyState
          title="Run your first mock interview"
          description="Pick a round and level. Your scorecards and progress will show up here."
          action={
            <Button asChild>
              <Link to="/app/new">Start now</Link>
            </Button>
          }
        />
      )}
      <DeleteSessionDialog session={toDelete} onClose={() => setToDelete(null)} />
    </div>
  );
}
