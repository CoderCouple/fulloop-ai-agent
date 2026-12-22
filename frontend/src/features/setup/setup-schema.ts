import { z } from "zod";
import type { Company, InterviewType, Language, Preset, SessionCreate } from "@/api/types";
import { loadPrefs } from "@/lib/prefs";

export const DEFAULT_QUESTIONS: Record<InterviewType, number> = { coding: 2, system_design: 1, resume_jd: 6 };

export const setupSchema = z
  .object({
    interviewType: z.enum(["coding", "system_design", "resume_jd"]),
    mode: z.enum(["mock", "practice"]),
    role: z.string().trim().min(2, "Enter the role you're preparing for").max(200),
    level: z.enum(["junior", "mid", "senior", "staff"]),
    focus: z.array(z.string()).max(10),
    numQuestions: z.number().int().min(1).max(8),
    timeLimitMin: z.number().int().min(5).max(180),
    language: z.enum(["python", "javascript", "typescript", "java", "cpp", "go"]).nullable(),
    questionId: z.string().nullable(),
    resumeText: z.string().max(20000, "Resume text is too long (20,000 characters max)"),
    jdText: z.string().max(20000, "Job description is too long (20,000 characters max)"),
    provider: z.string().nullable(),
    model: z.string().nullable(),
    presetId: z.string().nullable(),
    companyId: z.string().nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.interviewType === "coding" && !v.language)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["language"], message: "Choose a programming language" });
    if (v.interviewType === "resume_jd" && !v.resumeText.trim() && !v.jdText.trim())
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["resumeText"], message: "Add your resume, a job description, or both" });
  });

export type SetupValues = z.infer<typeof setupSchema>;

export const STEP_FIELDS: (keyof SetupValues)[][] = [
  ["interviewType", "mode", "presetId", "companyId"],
  ["role", "level", "focus", "numQuestions", "timeLimitMin", "language", "questionId", "resumeText", "jdText"],
  ["provider", "model"],
];

export function defaultValues(type: InterviewType = "coding", language: Language = "python"): SetupValues {
  return {
    interviewType: type,
    mode: "mock",
    role: "Software Engineer",
    level: "mid",
    focus: [],
    numQuestions: DEFAULT_QUESTIONS[type],
    timeLimitMin: 45,
    language: type === "coding" ? language : null,
    questionId: null,
    resumeText: "",
    jdText: "",
    provider: loadPrefs().provider,
    model: loadPrefs().model,
    presetId: null,
    companyId: null,
  };
}

/** Values a preset pre-fills (the user can still edit them afterwards). `null` preset = Custom. */
export function presetPrefill(preset: Preset | null, type: InterviewType): Partial<SetupValues> {
  if (!preset) return { presetId: null };
  const out: Partial<SetupValues> = { presetId: preset.id };
  if (preset.level) out.level = preset.level;
  if (preset.focus) out.focus = preset.focus.split(",").map((f) => f.trim()).filter(Boolean).slice(0, 10);
  if (preset.numQuestions) out.numQuestions = Math.min(8, Math.max(1, preset.numQuestions));
  else out.numQuestions = DEFAULT_QUESTIONS[type];
  if (preset.timeLimitMin) out.timeLimitMin = Math.min(180, Math.max(5, preset.timeLimitMin));
  return out;
}

type CompanyField = "level" | "focus" | "numQuestions" | "timeLimitMin";

/**
 * Values a company set suggests for a round. `keep(field)` marks fields the user (or a preset)
 * already chose; those are left alone. `null` company = no target company.
 */
export function companyPrefill(
  company: Company | null,
  type: InterviewType,
  keep: (field: CompanyField) => boolean = () => false,
): Partial<SetupValues> {
  const round = company?.rounds.find((r) => r.interviewType === type);
  if (!company || !round) return { companyId: null };
  const out: Partial<SetupValues> = { companyId: company.id };
  if (company.level && !keep("level")) out.level = company.level;
  if (round.focus && !keep("focus")) out.focus = round.focus.split(",").map((f) => f.trim()).filter(Boolean).slice(0, 10);
  if (round.numQuestions && !keep("numQuestions")) out.numQuestions = Math.min(8, Math.max(1, round.numQuestions));
  if (round.timeLimitMin && !keep("timeLimitMin")) out.timeLimitMin = Math.min(180, Math.max(5, round.timeLimitMin));
  return out;
}

export function toSessionCreate(v: SetupValues): SessionCreate {
  return {
    interviewType: v.interviewType,
    mode: v.mode,
    role: v.role.trim(),
    level: v.level,
    focus: v.focus.length ? v.focus.join(", ") : null,
    numQuestions: v.questionId ? 1 : v.numQuestions,
    timeLimitMin: v.timeLimitMin,
    language: v.interviewType === "coding" ? v.language : null,
    questionId: v.interviewType === "coding" ? v.questionId : null,
    resumeText: v.resumeText.trim() || null,
    jdText: v.jdText.trim() || null,
    provider: v.provider,
    model: v.model?.trim() || null,
    presetId: v.presetId,
    companyId: v.companyId,
  };
}

/** Wizard state (short fields) is mirrored in the URL so a refresh keeps it. */
const URL_KEYS = ["interviewType", "mode", "role", "level", "numQuestions", "timeLimitMin", "language", "questionId", "provider", "presetId", "companyId"] as const;

export function fromSearchParams(params: URLSearchParams): Partial<SetupValues> {
  const out: Record<string, unknown> = {};
  const type = params.get("type");
  if (type) out.interviewType = type;
  for (const k of URL_KEYS) {
    const v = params.get(k);
    if (v == null) continue;
    out[k] = k === "numQuestions" || k === "timeLimitMin" ? Number(v) : v;
  }
  const focus = params.get("focus");
  if (focus) out.focus = focus.split(",").filter(Boolean);
  return out as Partial<SetupValues>;
}

export function toSearchParams(v: SetupValues, step: number): URLSearchParams {
  const p = new URLSearchParams({ step: String(step) });
  for (const k of URL_KEYS) {
    const val = v[k];
    if (val != null && val !== "") p.set(k, String(val));
  }
  if (v.focus.length) p.set("focus", v.focus.join(","));
  return p;
}
