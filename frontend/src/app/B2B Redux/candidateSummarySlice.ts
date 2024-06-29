// src/b2b/features/candidateSummarySlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CandidateDetails {
  candidateId: string;
  name: string | null;
  email: string | null;
  contact: string | null;
  highestDegree: string | null;
  workExperience: number | null;
  status: string;
}

interface ResumeScores {
  overall: number | null;
  relevanceToJD: number | null;
  education: number | null;
  workExperience: number | null;
  certifications: number | null;
}

interface EvaluationScores {
  overallScore: number | null;
  resumeScores: ResumeScores;
  preScreeningScores?: { overall: number | null };
  codingInterviewScores?: { overall: number | null };
}

interface CandidateSummary {
  candidateDetails: CandidateDetails;
  evaluationScores: EvaluationScores;
}

interface JobDetails {
  id: string;
  jobTitle: string;
  status: string;
  jobSummary: string;
  employmentType: string;
  requiredSkills: string[];
  workplaceType: string;
  role: string;
  workLevel: string;
  location: string;
  salary: number;
  frequency: string;
  applied: number;
  shortlisted: number;
  interviewed: number;
  rejected: number;
  yearsOfExperience: number;
  postTime: number;
  requirements: string[];
  summary: CandidateSummary[];
}

interface Client {
  client_id: string;
  client_name: string;
  location: string;
  jobDetails: JobDetails[];
}

const initialState: Client = {
  client_id: "1",
  client_name: "Example Client",
  location: "Example Location",
  jobDetails: [
    {
      id: "123",
      jobTitle: "Software Engineer",
      status: "Published",
      jobSummary:
        "Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months.",
      employmentType: "Full-Time",
      requiredSkills: ["JavaScript", "React", "Node.js"],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid Level",
      location: "California, USA",
      salary: 120000,
      frequency: "Yearly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 3,
      postTime: 4,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
        "Strong communication and Analytical skills.",
      ],
      summary: [],
    },
  ],
};

export const candidateSummarySlice = createSlice({
  name: "candidateSummary",
  initialState,
  reducers: {
    setCandidateSummaries: (state, action: PayloadAction<CandidateSummary[]>) => {
      const jobIndex = state.jobDetails.findIndex(job => job.id === action.payload[0].candidateDetails.candidateId);
      if (jobIndex !== -1) {
        state.jobDetails[jobIndex].summary = action.payload;
      }
    },
    updateCandidateStatus: (
      state,
      action: PayloadAction<{ jobId: string; candidateId: string; status: string }>
    ) => {
      const jobIndex = state.jobDetails.findIndex(job => job.id === action.payload.jobId);
      if (jobIndex !== -1) {
        const candidateIndex = state.jobDetails[jobIndex].summary.findIndex(
          candidate => candidate.candidateDetails.candidateId === action.payload.candidateId
        );
        if (candidateIndex !== -1) {
          state.jobDetails[jobIndex].summary[candidateIndex].candidateDetails.status = action.payload.status;
        }
      }
    },
  },
});

export const { setCandidateSummaries, updateCandidateStatus } = candidateSummarySlice.actions;
export default candidateSummarySlice.reducer;
