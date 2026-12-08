import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Illustrated selectable cards with radio-group semantics (Radix RadioGroup). */
export function ChoiceCardGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn("grid gap-3", className)} {...props} />;
}

export interface ChoiceCardProps extends ComponentProps<typeof RadioGroupPrimitive.Item> {
  title: string;
  description?: string;
  image?: string;
  icon?: ReactNode;
}

export function ChoiceCard({ title, description, image, icon, className, ...props }: ChoiceCardProps) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        "group flex h-full flex-col items-start gap-3 rounded-xl border-2 border-border bg-card p-4 text-left transition-colors outline-none",
        "hover:border-brand/40 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[state=checked]:border-brand data-[state=checked]:bg-accent/40",
        className,
      )}
      {...props}
    >
      {image ? <img src={image} alt="" className="size-12 object-contain" width={48} height={48} /> : icon}
      <span className="font-semibold">{title}</span>
      {description && <span className="text-body-sm text-muted-foreground">{description}</span>}
    </RadioGroupPrimitive.Item>
  );
}
