import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Define types based on the API response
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
  overallScore: string;
  feedback: string;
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
  score?: number;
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
    },
    clearPreScreenDetails: (state) => {
      state.preScreenDetails = null;
    },
    updateInterviewerDetails(
      state,
      action: PayloadAction<InterviewerDetails>
    ) {
      state.interviewerDetails = action.payload;
    },
  },
});

export const { setPreScreenDetails, clearPreScreenDetails, updateInterviewerDetails } = preScreenDetailSlice.actions;
export default preScreenDetailSlice.reducer;
