import type { Language } from "@/api/types";

// Kept separate from code-editor.tsx so pages can use labels without loading Monaco.
export const LANGUAGE_LABEL: Record<Language, string> = {
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  java: "Java",
  cpp: "C++",
  go: "Go",
};
