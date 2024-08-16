import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { INTERVIEW_STATUS } from "../Const";
import { InterviewDetailsResponse } from "../Api/Api";

export interface CurrentFollowUpQuestions {
  parentQuestionId: string;
  followupQuestions: { [questionId: string]: Question };
}

export interface Question {
  questionId: string;
  question: string;
  questionSource: string;
  questionTags?: string[];
  answer?: string;
  isAnswered?: boolean;
}

export interface Interview {
  parentQuestion: Question;
  followupQuestions: { [questionId: string]: Question };
}

export interface PreScreenInterviewDetail {
  interviewCode: string;
  status: string;
  currentParentQuestionId: string;
  interview: { [questionId: string]: Interview };
  currentFollowupQuestions: CurrentFollowUpQuestions;
}

const initialPreScreenInterviewDetailState: PreScreenInterviewDetail = {
  interviewCode: "",
  status: INTERVIEW_STATUS.UNSTARTED,
  currentParentQuestionId: "",
  interview: {},
  currentFollowupQuestions: {
    parentQuestionId: "",
    followupQuestions: {},
  },
};

const preScreenInterviewDetailSlice = createSlice({
  name: "preScreenInterviewDetail",
  initialState: initialPreScreenInterviewDetailState,
  reducers: {
    setInterviewDetails: (
      state,
      action: PayloadAction<InterviewDetailsResponse>
    ) => {
      const { interviewDetails } = action.payload;
      state.status = interviewDetails.status;
      (state.currentParentQuestionId =
        interviewDetails.currentParentQuestionId),
        (state.interview = interviewDetails.interview.reduce(
          (acc: Record<string, Interview>, interview: any) => {
            acc[interview.questionId] = {
              parentQuestion: {
                questionId: interview.questionId,
                question: interview.question,
                questionSource: interview.questionSource,
                questionTags: interview.questionTags,
                answer: interview.answer,
                isAnswered: true,
              },
              followupQuestions: interview.followUpQuestions.reduce(
                (fAcc: Record<string, Question>, q: any) => {
                  fAcc[q.questionId] = {
                    questionId: q.questionId,
                    question: q.question,
                    questionSource: q.questionSource,
                    answer: q.answer,
                    isAnswered: true,
                  };
                  return fAcc;
                },
                {}
              ),
            };
            return acc;
          },
          {}
        )),
        interviewDetails.unansweredQuestions.forEach((q: any) => {
          if (!state.interview[q.questionId]) {
            state.interview[q.questionId] = {
              parentQuestion: {
                questionId: q.questionId,
                question: q.question,
                questionSource: q.questionSource,
                questionTags: q.questionTags,
                isAnswered: false,
              },
              followupQuestions: {},
            };
          }
        });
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
    addFollowupQuestions: (
      state,
      action: PayloadAction<{
        parentQuestionId: string;
        followupQuestions: { [questionId: string]: Question };
      }>
    ) => {
      const { parentQuestionId, followupQuestions } = action.payload;
      state.currentFollowupQuestions.parentQuestionId = parentQuestionId;
      state.currentFollowupQuestions.followupQuestions = {
        ...followupQuestions,
      };
    },
    setCurrentAskedFollowup: (
      state,
      action: PayloadAction<{
        parentQuestionId: string;
        followupQuestionIdAsked: string;
      }>
    ) => {
      const { parentQuestionId, followupQuestionIdAsked } = action.payload;
      const interview = state.interview[parentQuestionId];

      if (interview) {
        interview.followupQuestions = {
          ...interview.followupQuestions,
          [followupQuestionIdAsked]:
            state.currentFollowupQuestions.followupQuestions[
              followupQuestionIdAsked
            ],
        };
      }
    },
    updateInterviewAnswer: (
      state,
      action: PayloadAction<{ questionId: string; answer: string }>
    ) => {
      const { questionId, answer } = action.payload;
      const interview = Object.values(state.interview).find(
        (interview) =>
          interview.parentQuestion.questionId === questionId ||
          Object.keys(interview.followupQuestions).includes(questionId)
      );

      if (interview) {
        if (interview.parentQuestion.questionId === questionId) {
          interview.parentQuestion.answer = answer;
          interview.parentQuestion.isAnswered = true;
        } else if (interview.followupQuestions[questionId]) {
          interview.followupQuestions[questionId].answer = answer;
          interview.followupQuestions[questionId].isAnswered = true;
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
  addFollowupQuestions,
  updateInterviewAnswer,
  setCurrentAskedFollowup,
} = preScreenInterviewDetailSlice.actions;

export default preScreenInterviewDetailSlice.reducer;
