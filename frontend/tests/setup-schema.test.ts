import { describe, expect, it } from "vitest";
import { defaultValues, fromSearchParams, setupSchema, toSearchParams, toSessionCreate } from "@/features/setup/setup-schema";

describe("setup schema", () => {
  it("accepts the coding defaults", () => {
    expect(setupSchema.safeParse(defaultValues("coding")).success).toBe(true);
  });

  it("requires a language for coding rounds", () => {
    const r = setupSchema.safeParse({ ...defaultValues("coding"), language: null });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]).toMatchObject({ path: ["language"], message: "Choose a programming language" });
  });

  it("requires a resume or JD for resume/JD rounds", () => {
    const base = defaultValues("resume_jd");
    expect(setupSchema.safeParse(base).success).toBe(false);
    expect(setupSchema.safeParse({ ...base, jdText: "Senior backend role" }).success).toBe(true);
    expect(setupSchema.safeParse({ ...base, resumeText: "10 years Go" }).success).toBe(true);
  });

  it("rejects a blank role and out-of-range numbers", () => {
    expect(setupSchema.safeParse({ ...defaultValues(), role: " " }).success).toBe(false);
    expect(setupSchema.safeParse({ ...defaultValues(), timeLimitMin: 500 }).success).toBe(false);
    expect(setupSchema.safeParse({ ...defaultValues(), numQuestions: 0 }).success).toBe(false);
  });

  it("builds a SessionCreate payload", () => {
    const v = { ...defaultValues("coding"), focus: ["graphs", "dp"], questionId: "two-sum", model: "  " };
    expect(toSessionCreate(v)).toMatchObject({
      interviewType: "coding",
      language: "python",
      questionId: "two-sum",
      numQuestions: 1,
      focus: "graphs, dp",
      resumeText: null,
      model: null,
    });
    const sd = toSessionCreate({ ...defaultValues("system_design"), language: "python" as const });
    expect(sd).toMatchObject({ language: null, questionId: null, numQuestions: 1 });
  });

  it("round-trips wizard state through the URL", () => {
    const v = { ...defaultValues("system_design"), level: "senior" as const, focus: ["caching"], timeLimitMin: 60 };
    const back = fromSearchParams(toSearchParams(v, 1));
    expect(back).toMatchObject({ interviewType: "system_design", level: "senior", focus: ["caching"], timeLimitMin: 60 });
  });
});
