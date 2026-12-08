import { formatScore, scoreBucket } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ScoreRingProps {
  score: number;
  max?: number;
  size?: number;
  label?: string;
  className?: string;
}

/** Circular score gauge (SVG). */
export function ScoreRing({ score, max = 10, size = 140, label = "Overall", className }: ScoreRingProps) {
  const stroke = Math.max(8, size / 14);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, score / max));
  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${formatScore(score)} out of ${max}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`var(--score-${scoreBucket(score)})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-semibold tabular-nums" style={{ fontSize: size / 4 }}>
          {formatScore(score)}
        </span>
        <span className="text-body-sm text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}
