import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Inbox, type LucideIcon } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <Card className={cn("items-center gap-3 px-6 py-10 text-center", className)}>
      <span aria-hidden className="flex size-24 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Icon className="size-11" />
      </span>
      <h3 className="text-h3">{title}</h3>
      {description && <p className="max-w-md text-muted-foreground">{description}</p>}
      {action}
    </Card>
  );
}
