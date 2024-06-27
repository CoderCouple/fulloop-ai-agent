// src/b2b/features/jobApplicationSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CandidateDetails {
  candidateId: string;
  name: string;
  email: string;
  contact: string;
  highestDegree: string;
  workExperience: number;
  status: string;
}

interface ResumeScores {
  overall: number;
  relevanceToJD: number;
  education: number;
  workExperience: number;
  certifications: number;
}

interface EvaluationScores {
  overallScore: number;
  resumeScores: ResumeScores;
  preScreeningScores?: { overall: number };
  codingInterviewScores?: { overall: number };
}

interface JobApplication {
  candidateDetails: CandidateDetails;
  evaluationScores: EvaluationScores;
}

interface JobApplicationState {
  summary: JobApplication[];
}

const initialState: JobApplicationState = {
  summary: [],
};

export const jobApplicationSlice = createSlice({
  name: "jobApplication",
  initialState,
  reducers: {
    setJobApplications: (state, action: PayloadAction<JobApplication[]>) => {
      state.summary = action.payload;
    },
    updateJobApplicationStatus: (state, action: PayloadAction<{ candidateId: string, status: string }>) => {
      const index = state.summary.findIndex(app => app.candidateDetails.candidateId === action.payload.candidateId);
      if (index !== -1) {
        state.summary[index].candidateDetails.status = action.payload.status;
      }
    },
  },
});

export const { setJobApplications, updateJobApplicationStatus } = jobApplicationSlice.actions;
export default jobApplicationSlice.reducer;
