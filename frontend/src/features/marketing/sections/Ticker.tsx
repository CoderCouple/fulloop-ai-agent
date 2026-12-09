import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "../useStats";

export const TICKER_ITEMS = ["How it works", "Coding", "System design", "Resume & JD", "Live coaching", "Scorecards"];

/** Thin scrolling band (after the live fulloop.ai "How it works" ticker). Static under reduced motion. */
export function Ticker({ items = TICKER_ITEMS }: { items?: string[] }) {
  const still = prefersReducedMotion();
  const row = (
    <ul className="flex shrink-0 items-center">
      {items.map((t) => (
        <li key={t} className="flex items-center whitespace-nowrap px-5 text-[15px] font-medium text-brand">
          {t}
          <span className="ml-10 size-1.5 rounded-full bg-brand/50" aria-hidden />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="group overflow-hidden border-y border-brand/15 bg-brand-soft py-3" aria-label={items.join(", ")} role="marquee">
      <div className={cn("flex w-max", still ? "mx-auto flex-wrap justify-center" : "animate-[marquee_28s_linear_infinite] group-hover:[animation-play-state:paused]")}>
        {row}
        {/* Seamless loop: the keyframe moves -50%, so the track holds two identical halves (row×2 each). */}
        {!still && (
          <div aria-hidden className="flex">
            {row}
            {row}
            {row}
          </div>
        )}
      </div>
    </div>
  );
}
