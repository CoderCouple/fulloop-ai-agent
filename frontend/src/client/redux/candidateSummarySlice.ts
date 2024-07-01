// src/features/candidateSummarySlice.ts
// src/features/candidateSummarySlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";

export interface CandidateDetails {
  candidateId: string;
  name: string | null;
  email: string | null;
  contact: string | null;
  highestDegree: string | null;
  workExperience: number | null;
  status: string;
}

export interface ResumeScores {
  overall: number | null;
  relevanceToJD: number | null;
  education: number | null;
  workExperience: number | null;
  certifications: number | null;
}

export interface EvaluationScores {
  overallScore: number | null;
  resumeScores: ResumeScores;
  preScreeningScores?: { overall: number | null };
  codingInterviewScores?: { overall: number | null };
}

export interface CandidateSummary{
  candidateDetails: CandidateDetails;
  evaluationScores: EvaluationScores;
}

export interface JobApplication extends State {
   jobId: string,
   candidateSummaries: CandidateSummary[]
}

const initialCandidateSummaryState: JobApplication = {
  stateName: "JobApplicationState",
  jobId: "job_1",
  candidateSummaries: [
  {
    candidateDetails: {
      candidateId: "candidate_1",
      name: "John Doe",
      email: "john@example.com",
      contact: "1234567890",
      highestDegree: "B.Sc",
      workExperience: 5,
      status: "APPLIED",
    },
    evaluationScores: {
      overallScore: 8,
      resumeScores: {
        overall: 8,
        relevanceToJD: 7,
        education: 9,
        workExperience: 7,
        certifications: 6,
      },
      preScreeningScores: {
        overall: 8,
      },
      codingInterviewScores: {
        overall: 9,
      },
    },
  }]
};
  // Add more candidate summaries here...

export const candidateSummarySlice = createSlice({
  name: "candidateSummary",
  initialState: initialCandidateSummaryState,
  reducers: {
    setCandidateSummaries: (
      //@ts-ignore
      state,
      action: PayloadAction<JobApplication>
    ) => {
      return action.payload;
    },
  },
});

export const { setCandidateSummaries } = candidateSummarySlice.actions;
export default candidateSummarySlice.reducer;
export { initialCandidateSummaryState };
