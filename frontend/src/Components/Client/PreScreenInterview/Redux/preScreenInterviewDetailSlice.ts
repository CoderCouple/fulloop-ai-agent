import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { INTERVIEW_STATUS } from "../Const";

export interface Question {
  questionId: string;
  question: string;
  answer: string;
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
}

const initialPreScreenInterviewDetailState: PreScreenInterviewDetail = {
  interviewCode: "123",
  status: INTERVIEW_STATUS.UNSTARTED,
  currentParentQuestionId: "question_parentQuestionId",
  interview: [
    {
      parentQuestion: {
        questionId: "question_1",
        question: "Question",
        answer: "Answer",
      },
      followupQuestions: [
        {
          questionId: "question_1_follow_up_1",
          question: "Follow-up question",
          answer: "Follow-up Answer",
        },
      ],
    },
    {
      parentQuestion: {
        questionId: "question_2",
        question: "Question",
        answer: "Answer",
      },
      followupQuestions: [],
    },
  ],
};

const preScreenInterviewDetailSlice = createSlice({
  name: "preScreenInterviewDetail",
  initialState: initialPreScreenInterviewDetailState,
  reducers: {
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
  setInterviewCode,
  setInterviewStatus,
  setCurrentParentQuestionId,
  addInterviewQuestion,
  addFollowupQuestion,
  updateInterviewAnswer,
} = preScreenInterviewDetailSlice.actions;

export default preScreenInterviewDetailSlice.reducer;
