import { cva, type VariantProps } from "class-variance-authority";
import { formatScore, scoreBucket } from "@/lib/format";
import { cn } from "@/lib/utils";

const scorePillVariants = cva(
  "inline-flex items-center justify-center rounded-md font-semibold tabular-nums text-white",
  {
    variants: {
      bucket: {
        1: "bg-score-1",
        2: "bg-score-2",
        3: "bg-score-3",
        4: "bg-score-4",
        5: "bg-score-5",
      },
      size: { sm: "h-5 min-w-9 px-1.5 text-xs", md: "h-6 min-w-11 px-2 text-sm", lg: "h-8 min-w-14 px-3 text-base" },
    },
    defaultVariants: { size: "md" },
  },
);

export interface ScorePillProps extends Omit<VariantProps<typeof scorePillVariants>, "bucket"> {
  score: number;
  max?: number;
  className?: string;
}

/** Score badge colored by the score ramp; always shows the number (color is never the only signal). */
export function ScorePill({ score, max = 10, size, className }: ScorePillProps) {
  return (
    <span
      className={cn(scorePillVariants({ bucket: scoreBucket(score), size }), className)}
      aria-label={`Score ${formatScore(score)} out of ${max}`}
    >
      {formatScore(score)}
    </span>
  );
}
