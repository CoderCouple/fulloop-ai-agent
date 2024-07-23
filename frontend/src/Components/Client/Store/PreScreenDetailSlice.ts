import { createSlice, PayloadAction } from '@reduxjs/toolkit';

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

interface InterviewerDetails {
  overallScore: number;
  feedback: string;
  suspicion: string | null;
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
  interviewerDetails: InterviewerDetails | null;
}

const initialState: PreScreenDetailState = {
  preScreenDetails: null,
  interviewerDetails: null,
};

const preScreenDetailSlice = createSlice({
  name: 'preScreenDetail',
  initialState,
  reducers: {
    setPreScreenDetails: (state, action: PayloadAction<PreScreenDetails>) => {
      state.preScreenDetails = action.payload;
      state.interviewerDetails = {
        overallScore: action.payload.evaluation.interviewerScores.overall,
        feedback: action.payload.evaluation.interviewerFeedback.overall,
        suspicion: null,
      };
    },
    clearPreScreenDetails: (state) => {
      state.preScreenDetails = null;
      state.interviewerDetails = null;
    },
    updateInterviewerDetails: (
      state,
      action: PayloadAction<InterviewerDetails>
    ) => {
      state.interviewerDetails = action.payload;
      if (state.preScreenDetails) {
        state.preScreenDetails.evaluation.interviewerScores.overall = action.payload.overallScore;
        state.preScreenDetails.evaluation.interviewerFeedback.overall = action.payload.feedback;
      }
    },
    updateSuspicion: (
      state,
      action: PayloadAction<string | null>
    ) => {
      console.log(action.payload)
      if (state.interviewerDetails) {
        state.interviewerDetails.suspicion = action.payload;
      }
    },
  },
});

export const { setPreScreenDetails, clearPreScreenDetails, updateInterviewerDetails, updateSuspicion } = preScreenDetailSlice.actions;
export default preScreenDetailSlice.reducer;