export interface StarFields {
  situation: string;
  task: string;
  action: string;
  result: string;
}

export const EMPTY_STAR: StarFields = { situation: "", task: "", action: "", result: "" };

export const STAR_PARTS: { key: keyof StarFields; label: string; letter: string; hint: string }[] = [
  { key: "situation", letter: "S", label: "Situation", hint: "Where and when? Set the scene in one or two sentences." },
  { key: "task", letter: "T", label: "Task", hint: "What were you responsible for? What was the goal?" },
  { key: "action", letter: "A", label: "Action", hint: "What did YOU do? Use “I”, name the decisions and trade-offs." },
  { key: "result", letter: "R", label: "Result", hint: "What changed? Use numbers: latency, revenue, time saved, users." },
];

/** STAR fields → Markdown answer; empty parts are left out. */
export function composeStar(f: StarFields): string {
  return STAR_PARTS.filter((p) => f[p.key].trim())
    .map((p) => `**${p.label}:** ${f[p.key].trim()}`)
    .join("\n\n");
}

export function starCompleteness(f: StarFields): Record<keyof StarFields, boolean> {
  return {
    situation: !!f.situation.trim(),
    task: !!f.task.trim(),
    action: !!f.action.trim(),
    result: !!f.result.trim(),
  };
}
