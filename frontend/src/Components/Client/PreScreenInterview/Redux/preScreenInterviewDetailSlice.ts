import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { INTERVIEW_STATUS } from "../Const";

export interface Question {
  questionId: string;
  question: string;
  questionTags?: string[];
  answer?: string;
}

export interface Interview {
  parentQuestion: Question;
  followupQuestions: Question[];
}

export interface PreScreenInterviewDetail {
  interviewCode: string;
  status: string;
  currentParentQuestionId: string;
  interview: Interview[];
  unansweredQuestions: Question[];
}

const initialPreScreenInterviewDetailState: PreScreenInterviewDetail = {
  interviewCode: "123",
  status: INTERVIEW_STATUS.UNSTARTED,
  currentParentQuestionId: "",
  interview: [],
  unansweredQuestions: [],
};

const preScreenInterviewDetailSlice = createSlice({
  name: "preScreenInterviewDetail",
  initialState: initialPreScreenInterviewDetailState,
  reducers: {
    setInterviewDetails: (
      state,
      action: PayloadAction<PreScreenInterviewDetail>
    ) => {
      state.currentParentQuestionId = action.payload.currentParentQuestionId;
      state.interview = action.payload.interview;
      state.interviewCode = action.payload.interviewCode;
      state.status = action.payload.status;
      state.unansweredQuestions = action.payload.unansweredQuestions;
      // return action.payload;
    },
    setInterviewCode: (state, action: PayloadAction<string>) => {
      state.interviewCode = action.payload;
    },
    setInterviewStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload;
    },
    setCurrentParentQuestionId: (state, action: PayloadAction<string>) => {
      state.currentParentQuestionId = action.payload;
    },
    addInterviewQuestion: (state, action: PayloadAction<Interview>) => {
      state.interview.push(action.payload);
    },
    addFollowupQuestion: (
      state,
      action: PayloadAction<{
        parentQuestionId: string;
        followupQuestion: Question;
      }>
    ) => {
      const { parentQuestionId, followupQuestion } = action.payload;
      const interview = state.interview.find(
        (interview) => interview.parentQuestion.questionId === parentQuestionId
      );
      if (interview) {
        interview.followupQuestions.push(followupQuestion);
      }
    },
    updateInterviewAnswer: (
      state,
      action: PayloadAction<{ questionId: string; answer: string }>
    ) => {
      const { questionId, answer } = action.payload;
      const currentInterview = state.interview.find(
        (interview) =>
          interview.parentQuestion.questionId === state.currentParentQuestionId
      );

      if (!currentInterview) {
        return;
      }

      if (currentInterview.parentQuestion.questionId === questionId) {
        currentInterview.parentQuestion.answer = answer;
      } else {
        const followupQuestion = currentInterview.followupQuestions.find(
          (q) => q.questionId === questionId
        );
        if (followupQuestion) {
          followupQuestion.answer = answer;
        }
      }
    },
  },
});

export const {
  setInterviewDetails,
  setInterviewCode,
  setInterviewStatus,
  setCurrentParentQuestionId,
  addInterviewQuestion,
  addFollowupQuestion,
  updateInterviewAnswer,
} = preScreenInterviewDetailSlice.actions;

export default preScreenInterviewDetailSlice.reducer;
