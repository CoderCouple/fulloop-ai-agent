import {
  CodingScores,
  PreScreeningScores,
  ResumeScores,
} from "@src/Components/Client/Store/candidateSummarySlice";

export const MAX_TOTAL_SCORE = 10;

export const MAX_DISPLAYED_COMPANIES = 3;

export const MAX_COMPANY_NAME_LENGTH = 32;

export const CANDIDATE_SUMMARY_NOT_AVAILABLE = "No summary available";

export const EVALUATION_NOT_AVAILABLE = "Evaluation not available";

export type ScoreType =
  | keyof ResumeScores
  | "yearsOfExperience"
  | "overallScore"
  | "resumeOverall"
  | "preScreenOverall"
  | "codingOverall"
  | keyof PreScreeningScores
  | keyof CodingScores;

export const MAX_SKILLS_DISPLAY_LIMIT = 3; 