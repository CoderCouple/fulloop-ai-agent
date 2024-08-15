import {
  CodingScores,
  PreScreeningScores,
  ResumeScores,
} from "../Store/candidateSummarySlice";

export const MAX_TOTAL_SCORE = 10;

export type ScoreType =
  | keyof ResumeScores
  | "yearsOfExperience"
  | "overallScore"
  | "resumeOverall"
  | "preScreenOverall"
  | "codingOverall"
  | keyof PreScreeningScores
  | keyof CodingScores;
