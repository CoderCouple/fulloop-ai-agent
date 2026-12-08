import type { InterviewType, SessionSummary } from "@/api/types";

export interface DashboardStats {
  completed: number;
  inProgress: number;
  averageScore: number | null;
  /** Average of the latest 3 completed minus the 3 before (null when not enough data). */
  scoreTrend: number | null;
  bestRound: { type: InterviewType; average: number } | null;
  thisWeek: number;
  lastWeek: number;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const DAY = 86_400_000;

export function computeDashboardStats(sessions: SessionSummary[], now = Date.now()): DashboardStats {
  const done = sessions
    .filter((s) => s.status === "completed" && s.overallScore != null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const scores = done.map((s) => s.overallScore as number);
  const recent = avg(scores.slice(0, 3));
  const before = avg(scores.slice(3, 6));
  const byType = new Map<InterviewType, number[]>();
  for (const s of done) byType.set(s.interviewType, [...(byType.get(s.interviewType) ?? []), s.overallScore as number]);
  let bestRound: DashboardStats["bestRound"] = null;
  for (const [type, xs] of byType) {
    const a = avg(xs) as number;
    if (!bestRound || a > bestRound.average) bestRound = { type, average: a };
  }
  const age = (s: SessionSummary) => now - new Date(s.createdAt).getTime();
  return {
    completed: done.length,
    inProgress: sessions.filter((s) => ["preparing", "in_progress", "wrapping_up", "grading"].includes(s.status)).length,
    averageScore: avg(scores),
    scoreTrend: recent != null && before != null ? recent - before : null,
    bestRound,
    thisWeek: sessions.filter((s) => age(s) < 7 * DAY).length,
    lastWeek: sessions.filter((s) => age(s) >= 7 * DAY && age(s) < 14 * DAY).length,
  };
}

/** Daily average score for completed sessions within the last `days` days. */
export function scoreSeries(sessions: SessionSummary[], days: number, now = Date.now()) {
  const byDay = new Map<string, number[]>();
  for (const s of sessions) {
    if (s.status !== "completed" || s.overallScore == null) continue;
    const t = new Date(s.createdAt).getTime();
    if (now - t > days * DAY) continue;
    const key = new Date(t).toISOString().slice(0, 10);
    byDay.set(key, [...(byDay.get(key) ?? []), s.overallScore]);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, xs]) => ({ date, score: Math.round((avg(xs) as number) * 10) / 10, interviews: xs.length }));
}
