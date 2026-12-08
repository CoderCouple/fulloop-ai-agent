import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

export interface PublicStats {
  interviewsCompleted: number;
  interviewsStarted: number;
  candidates: number;
  questionsAnswered: number;
  codeRuns: number;
  byType: Record<string, number>;
}

/** Live aggregate counts; marketing degrades gracefully (historical figures only) if this fails. */
export function usePublicStats() {
  return useQuery({
    queryKey: ["public-stats"],
    queryFn: () => api<PublicStats>("/stats"),
    staleTime: 60_000,
    retry: false,
  });
}

/** 1234 → "1,234"; 12500 → "12.5k"; values ≥ 10k are abbreviated. */
export function formatCount(n: number): string {
  if (!Number.isFinite(n) || n < 0) return "0";
  if (n >= 1_000_000) return `${trim(n / 1_000_000)}M`;
  if (n >= 10_000) return `${trim(n / 1_000)}k`;
  return Math.round(n).toLocaleString("en-US");
}

const trim = (x: number) => (Math.round(x * 10) / 10).toString();

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function useInView<T extends Element>(options: IntersectionObserverInit = { threshold: 0.3 }) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setInView(true), options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return { ref, inView };
}

/** Animates 0 → target once `start` is true (instant when reduced motion is preferred). */
export function useCountUp(target: number, start: boolean, durationMs = 1400): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (prefersReducedMotion() || durationMs <= 0) {
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / durationMs);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, durationMs]);
  return value;
}
