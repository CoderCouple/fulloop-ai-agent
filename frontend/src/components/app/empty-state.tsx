import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Looper, type LooperName } from "./brand";

export function EmptyState({
  title,
  description,
  action,
  looper = "olive",
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  looper?: LooperName;
  className?: string;
}) {
  return (
    <Card className={cn("items-center gap-3 px-6 py-10 text-center", className)}>
      <Looper name={looper} className="size-24" />
      <h3 className="text-h3">{title}</h3>
      {description && <p className="max-w-md text-muted-foreground">{description}</p>}
      {action}
    </Card>
  );
}
