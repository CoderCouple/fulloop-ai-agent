import type { InterviewType, Level, Verdict } from "@/api/types";

export const TYPE_LABEL: Record<InterviewType, string> = {
  coding: "Coding",
  system_design: "System design",
  resume_jd: "Resume & JD",
};

export const LEVEL_LABEL: Record<Level, string> = { junior: "Junior", mid: "Mid", senior: "Senior", staff: "Staff" };

export const VERDICT_LABEL: Record<Verdict, string> = {
  strong_hire: "Strong hire",
  hire: "Hire",
  lean_hire: "Lean hire",
  lean_no_hire: "Lean no hire",
  no_hire: "No hire",
};

/** 0–10 score → score ramp bucket 1..5. */
export function scoreBucket(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score >= 8.5) return 5;
  if (score >= 7) return 4;
  if (score >= 5.5) return 3;
  if (score >= 4) return 2;
  return 1;
}

export function formatScore(score: number | null | undefined): string {
  return score == null ? "—" : (Math.round(score * 10) / 10).toFixed(1);
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0");
  return h ? `${h}:${mm}:${String(sec).padStart(2, "0")}` : `${mm}:${String(sec).padStart(2, "0")}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatCost(usd: number | null | undefined): string {
  if (usd == null) return "—";
  return usd < 0.01 ? "<$0.01" : `$${usd.toFixed(2)}`;
}

/** "just now", "5 min ago", "3 h ago", "2 days ago", then a date. */
export function formatRelative(iso: string, now: Date = new Date()): string {
  const s = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} day${s < 2 * 86400 ? "" : "s"} ago`;
  return formatDate(iso);
}
