import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";
import { CandidateApplicationTabs } from "../Common/Enums";

export interface Analytics {
  applied: number;
  resumeReviewed: number;
  shortlisted: number;
  rejected: number;
  preScreenRequested: number;
  preScreenCompleted: number;
  codingInterviewRequested: number;
  codingInterviewCompleted: number;
}

export interface CandidateDetails {
  candidateId: string;
  name: string | null;
  email: string | null;
  contact: string | null;
  highestDegree: string | null;
  workExperience: number | null;
  topSkillExperience: number | null;
  status: string;
  resumeDetails: ResumeDetails;
}

export interface ResumeDetails {
  name: string;
  email: string;
  contact: string;
  university: string[];
  highestDegree: string;
  course: string[];
  yearsOfWorkExperience: number | null;
  workExperience: WorkExperience[];
  topSkills: string[];
  certifications: string[];
}

export interface WorkExperience {
  company: string;
  dates: string;
  jobTitle: string;
  responsibilities: string[];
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
  codingScores?: CodingScores;
}

export interface ResumeFeedback {
  positives: string[];
  negatives: string[];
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
  isVisible: boolean;
  order: number;
}

type ScoreType =
  | keyof ResumeScores
  | "yearsOfExperience"
  | "overallScore"
  | "resumeOverall"
  | "preScreenOverall"
  | "codingOverall"
  | keyof PreScreeningScores
  | keyof CodingScores;

export interface filterConditions {
  scoreType: ScoreType;
  condition: string;
  conditionValue: string;
  conditionValue2: string;
  sortOrder: string;
  sortColumn: ScoreType;
}

export interface JobApplication extends State {
  selectedCandidateId: string;
  candidateSummaries: CandidateSummary[];
  statistics: Analytics;
  filterConditions: filterConditions;
  tab: CandidateApplicationTabs;
}

const initialCandidateSummaryState: JobApplication = {
  stateName: "JobApplicationState",
  tab: CandidateApplicationTabs.OVERALL,
  selectedCandidateId: "",
  candidateSummaries: [],
  filterConditions: {
    scoreType: "relevanceToJD",
    sortColumn: "relevanceToJD",
    condition: "",
    conditionValue: "No Condition",
    conditionValue2: "",
    sortOrder: "ascending",
  },
  statistics: {
    applied: -1,
    resumeReviewed: -1,
    shortlisted: -1,
    rejected: -1,
    preScreenRequested: -1,
    preScreenCompleted: -1,
    codingInterviewRequested: -1,
    codingInterviewCompleted: -1,
  },
};

export const candidateSummarySlice = createSlice({
  name: "candidateSummary",
  initialState: initialCandidateSummaryState,
  reducers: {
    setTab: (
      state,
      action: PayloadAction<{ tab: CandidateApplicationTabs }>
    ) => {
      state.tab = action.payload.tab;
    },
    updateCandidateStatus: (
      state,
      action: PayloadAction<{ candidateId: string; status: string }>
    ) => {
      const { candidateId, status } = action.payload;
      const candidate = state.candidateSummaries.find(
        (candidate) => candidate.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        switch (candidate.candidateDetails.status) {
          case "APPLIED": {
            state.statistics.applied = state.statistics.applied - 1;
            break;
          }
          case "RESUME_REVIEWED": {
            state.statistics.resumeReviewed =
              state.statistics.resumeReviewed - 1;
            break;
          }
          case "SHORTLISTED": {
            state.statistics.shortlisted = state.statistics.shortlisted - 1;
            break;
          }
          case "REJECTED": {
            state.statistics.rejected = state.statistics.rejected - 1;
            break;
          }
        }
        switch (status) {
          case "APPLIED": {
            state.statistics.applied = state.statistics.applied + 1;
            break;
          }
          case "RESUME_REVIEWED": {
            state.statistics.resumeReviewed =
              state.statistics.resumeReviewed + 1;
            break;
          }
          case "SHORTLISTED": {
            state.statistics.shortlisted = state.statistics.shortlisted + 1;
            break;
          }
          case "REJECTED": {
            state.statistics.rejected = state.statistics.rejected + 1;
            break;
          }
        }
        candidate.candidateDetails.status = status;
      }
    },
    setCandidateSummaries: (
      state,
      action: PayloadAction<CandidateSummary[]>
    ) => {
      state.candidateSummaries = action.payload.map((candidate, index) => ({
        ...candidate,
        isVisible:
          candidate.candidateDetails.name !== null &&
          Object.values(candidate.evaluationScores.resumeScores).some(
            (score) => score !== null
          ),
        order: index,
      }));

      const statistics = {
        applied: 0,
        resumeReviewed: 0,
        shortlisted: 0,
        rejected: 0,
        preScreenRequested: 0,
        preScreenCompleted: 0,
        codingInterviewRequested: 0,
        codingInterviewCompleted: 0,
      };

      state.candidateSummaries.forEach((candidate) => {
        switch (candidate.candidateDetails.status) {
          case "APPLIED": {
            statistics.applied = statistics.applied + 1;
            break;
          }
          case "RESUME_REVIEWED": {
            statistics.resumeReviewed = statistics.resumeReviewed + 1;
            break;
          }
          case "SHORTLISTED": {
            statistics.shortlisted = statistics.shortlisted + 1;
            break;
          }
          case "REJECTED": {
            statistics.rejected = statistics.rejected + 1;
            break;
          }
        }
      });
      state.statistics = statistics;
    },

    updateCandidateSummaries: (
      state,
      action: PayloadAction<CandidateSummary[]>
    ) => {
      const newSummaries = action.payload;

      newSummaries.forEach((candidate) => {
        const existingCandidateIndex = state.candidateSummaries.findIndex(
          (c) =>
            c.candidateDetails.candidateId ===
            candidate.candidateDetails.candidateId
        );

        if (existingCandidateIndex !== -1) {
          // Update the existing candidate
          state.candidateSummaries[existingCandidateIndex] = {
            ...candidate,
            isVisible:
              candidate.candidateDetails.name !== null &&
              Object.values(candidate.evaluationScores.resumeScores).some(
                (score) => score !== null
              ),
            order: existingCandidateIndex,
          };
        } else {
          // Add new candidate
          state.candidateSummaries.push({
            ...candidate,
            isVisible:
              candidate.candidateDetails.name !== null &&
              Object.values(candidate.evaluationScores.resumeScores).some(
                (score) => score !== null
              ),
            order: state.candidateSummaries.length,
          });
        }
      });

      const statistics = {
        applied: 0,
        resumeReviewed: 0,
        shortlisted: 0,
        rejected: 0,
        preScreenRequested: 0,
        preScreenCompleted: 0,
        codingInterviewRequested: 0,
        codingInterviewCompleted: 0,
      };

      state.candidateSummaries.forEach((candidate) => {
        switch (candidate.candidateDetails.status) {
          case "APPLIED": {
            statistics.applied = statistics.applied + 1;
            break;
          }
          case "RESUME_REVIEWED": {
            statistics.resumeReviewed = statistics.resumeReviewed + 1;
            break;
          }
          case "SHORTLISTED": {
            statistics.shortlisted = statistics.shortlisted + 1;
            break;
          }
          case "REJECTED": {
            statistics.rejected = statistics.rejected + 1;
            break;
          }
        }
      });
      state.statistics = statistics;
    },

    updateCandidateDetails: (
      state,
      action: PayloadAction<{
        candidateId: string;
        details: Partial<CandidateDetails>;
      }>
    ) => {
      const { candidateId, details } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.candidateDetails = {
          ...candidate.candidateDetails,
          ...details,
        };
      }
    },
    updateEvaluationScores: (
      state,
      action: PayloadAction<{
        candidateId: string;
        scores: Partial<EvaluationScores>;
      }>
    ) => {
      const { candidateId, scores } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.evaluationScores = {
          ...candidate.evaluationScores,
          ...scores,
        };
      }
    },
    updateEvaluationFeedbacks: (
      state,
      action: PayloadAction<{
        candidateId: string;
        feedbacks: Partial<EvaluationFeedbacks>;
      }>
    ) => {
      const { candidateId, feedbacks } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.evaluationFeedbacks = {
          ...candidate.evaluationFeedbacks,
          ...feedbacks,
        };
      }
    },

    setSelectedCandidateId: (state, action: PayloadAction<string>) => {
      state.selectedCandidateId = action.payload;
    },

    setCandidateVisibility: (
      state,
      action: PayloadAction<{ candidateId: string; isVisible: boolean }>
    ) => {
      const { candidateId, isVisible } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.isVisible = isVisible;
      }
    },
    setCandidateOrder: (
      state,
      action: PayloadAction<{ candidateId: string; order: number }>
    ) => {
      const { candidateId, order } = action.payload;
      const candidate = state.candidateSummaries.find(
        (c) => c.candidateDetails.candidateId === candidateId
      );
      if (candidate) {
        candidate.order = order;
      }
    },
    setFilterConditions: (
      state,
      action: PayloadAction<{
        condition: string;
        conditionValue: string;
        conditionValue2: string;
        sortOrder: string;
      }>
    ) => {
      state.filterConditions.condition = action.payload.condition;
      state.filterConditions.conditionValue = action.payload.conditionValue;
      state.filterConditions.conditionValue2 = action.payload.conditionValue2;
      state.filterConditions.sortOrder = action.payload.sortOrder;
    },
    setScoreType: (state, action: PayloadAction<ScoreType>) => {
      state.filterConditions.scoreType = action.payload;
    },
    setSortColumn: (state, action: PayloadAction<ScoreType>) => {
      state.filterConditions.sortColumn = action.payload;
    },
  },
});

export const {
  setCandidateSummaries,
  updateCandidateSummaries,
  updateCandidateStatus,
  setSelectedCandidateId,
  setCandidateVisibility,
  setCandidateOrder,
  setFilterConditions,
  setTab,
  setScoreType,
  setSortColumn,
} = candidateSummarySlice.actions;
export default candidateSummarySlice.reducer;
export { initialCandidateSummaryState };
