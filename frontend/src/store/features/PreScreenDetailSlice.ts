import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface PreScreeningScores {
  overall: number;
  subjectMatterExpertise: number;
  primarySkillLevel: number;
  resumeAuthenticity: number;
  communication: number;
  conceptClarity: number;
}

interface PreScreeningFeedback {
  positives: string[];
  negatives: string[];
  overall: string;
  subjectMatterExpertise: string;
  primarySkillLevel: string;
  resumeAuthenticity: string;
  communication: string;
  conceptClarity: string;
}

interface InterviewerScores {
  overall: number;
}

interface InterviewerFeedback {
  overall: string;
}

interface Evaluation {
  preScreeningScores: PreScreeningScores;
  preScreeningFeedback: PreScreeningFeedback;
  interviewerScores: InterviewerScores;
  interviewerFeedback: InterviewerFeedback;
}

interface FollowUpQuestion {
  questionId: string;
  question: string;
  answer: string;
}

interface Interview {
  questionId: string;
  question: string;
  questionSource: string;
  questionTags: string[];
  significanceFactor: number;
  answer: string;
  score: number;
  followUpQuestions: FollowUpQuestion[];
}

interface PreScreenDetails {
  evaluation: Evaluation;
  interview: Interview[];
}

interface PreScreenDetailState {
  preScreenDetails: PreScreenDetails | null;
  interviewerSuspicion: string | null;
}

const initialState: PreScreenDetailState = {
  preScreenDetails: null,
  interviewerSuspicion: null,
};

const preScreenDetailSlice = createSlice({
  name: "preScreenDetail",
  initialState,
  reducers: {
    setPreScreenDetails: (state, action: PayloadAction<PreScreenDetails>) => {
      state.preScreenDetails = action.payload;
    },
    clearPreScreenDetails: (state) => {
      state.preScreenDetails = null;
    },
    updateInterviewerDetails: (
      state,
      action: PayloadAction<{ score: number; feedback: string }>
    ) => {
      if (state.preScreenDetails) {
        state.preScreenDetails.evaluation.interviewerScores.overall =
          action.payload.score;
        state.preScreenDetails.evaluation.interviewerFeedback.overall =
          action.payload.feedback;
      }
    },
    updateSuspicion: (state, action: PayloadAction<string | null>) => {
      console.log(action.payload);
      state.interviewerSuspicion = action.payload;
    },
    updateInterviewerFeedback: (state, action: PayloadAction<string>) => {
      if (state.preScreenDetails) {
        state.preScreenDetails.evaluation.interviewerFeedback.overall =
          action.payload;
      }
    },
    updateInterviewerScore: (state, action: PayloadAction<number>) => {
      if (state.preScreenDetails) {
        state.preScreenDetails.evaluation.interviewerScores.overall =
          action.payload;
      }
    },
  },
});

export const {
  setPreScreenDetails,
  clearPreScreenDetails,
  updateInterviewerDetails,
  updateSuspicion,
  updateInterviewerFeedback,
  updateInterviewerScore,
} = preScreenDetailSlice.actions;
export default preScreenDetailSlice.reducer;
