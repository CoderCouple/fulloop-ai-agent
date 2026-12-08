import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Report metric with a borrowed feedback icon (hints, bugs, time, complexity). */
export function MetricCard({ icon, label, value, className }: { icon: string; label: string; value: string | number; className?: string }) {
  return (
    <Card className={cn("flex-row items-center gap-3 px-4 py-3", className)}>
      <img src={icon} alt="" className="size-9" width={36} height={36} />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-semibold">{value}</p>
      </div>
    </Card>
  );
}
