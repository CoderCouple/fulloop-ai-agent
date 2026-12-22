import { useState } from "react";
import { Link } from "react-router";

import { useCompanies, usePresets, useSessions } from "@/api/queries";
import type { SessionSummary } from "@/api/types";
import { EmptyState } from "@/components/app/empty-state";
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { SessionsDataTable } from "@/components/data-table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DeleteSessionDialog } from "@/features/shared/DeleteSessionDialog";

export default function HistoryPage() {
  const { data, isLoading, error } = useSessions();
  const { data: presets } = usePresets();
  const { data: companies } = useCompanies();
  const [toDelete, setToDelete] = useState<SessionSummary | null>(null);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">History</h1>
        <p className="text-muted-foreground">Every interview you've run, with scores and reports.</p>
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}
      {isLoading ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : data?.length ? (
        <>
          {data.some((s) => s.status === "completed") && <ChartAreaInteractive sessions={data} />}
          <SessionsDataTable data={data} presets={presets} companies={companies} onDelete={setToDelete} />
        </>
      ) : (
        <EmptyState
          title="No interviews yet"
          action={
            <Button asChild>
              <Link to="/app/new">Start an interview</Link>
            </Button>
          }
        />
      )}
      <DeleteSessionDialog session={toDelete} onClose={() => setToDelete(null)} />
    </div>
  );
}
