import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";

export interface CandidateDetails {
  candidateId: string;
  name: string | null;
  email: string | null;
  contact: string | null;
  highestDegree: string | null;
  workExperience: number | null;
  topSkillExperience: number | null;
  status: string;
}

export interface ResumeScores {
  overall: number | null;
  relevanceToJD: number | null;
  education: number | null;
  workExperience: number | null;
  certifications: number | null;
}

export interface PreScreeningScores {
  overall: number | null;
  subjectMatterExpertise: number | null;
  primarySkillLevel: number | null;
  resumeAuthenticity: number | null;
  communication: number | null;
  conceptClarity: number | null;
}

export interface CodingScores {
  overall: number | null;
  problemSolving: number | null;
  coding: number | null;
  timeManagement: number | null;
  debugging: number | null;
  optimization: number | null;
  communication: number | null;
}

export interface EvaluationScores {
  overallScore: number | null;
  resumeScores: ResumeScores;
  preScreeningScores?: PreScreeningScores;
  codingInterviewScores?: CodingScores;
}

export interface ResumeFeedback {
  overall: string;
  relevanceToJD: string;
  education: string;
  workExperience: string;
  certifications: string;
}

export interface PreScreeningFeedback {
  positives: string[];
  negatives: string[];
  overall: string;
  subjectMatterExpertise: string;
  primarySkillLevel: string;
  resumeAuthenticity: string;
  communication: string;
  conceptClarity: string;
}

export interface CodingFeedback {
  positives: string[];
  negatives: string[];
  overall: string;
  problemSolving: string;
  coding: string;
  timeManagement: string;
  debugging: string;
  optimization: string;
  communication: string;
}

export interface EvaluationFeedbacks {
  overallFeedback: string;
  resumeFeedback: ResumeFeedback;
  preScreeningFeedback: PreScreeningFeedback;
  codingFeedback: CodingFeedback;
}

export interface CandidateSummary {
  candidateDetails: CandidateDetails;
  evaluationScores: EvaluationScores;
  evaluationFeedbacks: EvaluationFeedbacks;
}

export interface JobApplication extends State {
  jobId: string;
  candidateSummaries: CandidateSummary[];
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
        topSkillExperience: 6.4,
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
          subjectMatterExpertise: 8.0,
          primarySkillLevel: 9.0,
          resumeAuthenticity: 8.0,
          communication: 9.0,
          conceptClarity: 10.0,
        },
        codingInterviewScores: {
          overall: 7.0,
          problemSolving: 9.0,
          coding: 8.0,
          timeManagement: 7.0,
          debugging: 6.0,
          optimization: 0.0,
          communication: 10.0,
        },
      },
      evaluationFeedbacks: {
        overallFeedback: "Overall feedback",
        resumeFeedback: {
          overall: "",
          relevanceToJD: "",
          education: "",
          workExperience: "",
          certifications: "",
        },
        preScreeningFeedback: {
          positives: ["positive 1"],
          negatives: ["negative 1"],
          overall: "",
          subjectMatterExpertise: "",
          primarySkillLevel: "",
          resumeAuthenticity: "",
          communication: "",
          conceptClarity: "",
        },
        codingFeedback: {
          positives: ["positive 1"],
          negatives: ["negative 1"],
          overall: "",
          problemSolving: "",
          coding: "",
          timeManagement: "",
          debugging: "",
          optimization: "",
          communication: "",
        },
      },
    },
  ],
};

export const candidateSummarySlice = createSlice({
  name: "candidateSummary",
  initialState: initialCandidateSummaryState,
  reducers: {
    setCandidateSummaries: (state, action: PayloadAction<JobApplication>) => {
      return action.payload;
    },
  },
});

export const { setCandidateSummaries } = candidateSummarySlice.actions;
export default candidateSummarySlice.reducer;
export { initialCandidateSummaryState };
