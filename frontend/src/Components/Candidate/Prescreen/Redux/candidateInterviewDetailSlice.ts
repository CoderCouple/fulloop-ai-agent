import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Question {
  questionId: string;
  question: string;
  questionSource?: string;
  questionTags?: string[];
  answer?: string;
  isAnswered?: boolean;
  followUpQuestions?: Question[];
}
export interface Interview {
  parentQuestion: Question;
  followupQuestions: { [questionId: string]: Question };
}
export interface CandidateInterviewDetail {
  questions: Question[];
  currentQuestion?: number;
}

const initialCandidateInterviewDetailState: CandidateInterviewDetail = {
  questions: [],
};

const candidateInterviewDetailSlice = createSlice({
  name: "candidateInterviewDetail",
  initialState: initialCandidateInterviewDetailState,
  reducers: {
    setCurrentQuestion: (state, action: PayloadAction<number>) => {
      state.currentQuestion = action.payload;
    },
    updateInterviewAnswer: (
      state,
      action: PayloadAction<{ questionId: string; answer: string }>
    ) => {
      const { questionId, answer } = action.payload;
      const currentInterview = state.questions.find((question) => {
        return (
          question.questionId === questionId ||
          question.followUpQuestions?.some(
            (followUpQuestion) => followUpQuestion.questionId === questionId
          )
        );
      });

      if (!currentInterview) {
        return;
      }
      if (currentInterview.questionId === questionId) {
        currentInterview.answer = answer;
        currentInterview.isAnswered = true;
      } else {
        const followUpQuestion = currentInterview.followUpQuestions?.find(
          (followUp) => followUp.questionId === questionId
        );

        if (followUpQuestion) {
          followUpQuestion.answer = answer;
          followUpQuestion.isAnswered = true;
        }
      }
    },
    setInterviewDetails: (
      state,
      action: PayloadAction<CandidateInterviewDetail>
    ) => {
      state.questions = action.payload.questions.map((question) => ({
        ...question,
        isAnswered: false,
      }));
    },
    addFollowUpQuestion: (
      state,
      action: PayloadAction<{
        parentQuestionId: string;
        followUpQuestion: Question;
      }>
    ) => {
      const { parentQuestionId, followUpQuestion } = action.payload;
      const parentQuestion = state.questions.find(
        (question) => question.questionId === parentQuestionId
      );

      if (parentQuestion) {
        if (!parentQuestion.followUpQuestions) {
          parentQuestion.followUpQuestions =
            parentQuestion.followUpQuestions || [];
        }
        parentQuestion.followUpQuestions = [
          ...parentQuestion.followUpQuestions,
          { ...followUpQuestion, isAnswered: false },
        ];
      }
    },
  },
});

export const {
  setInterviewDetails,
  updateInterviewAnswer,
  addFollowUpQuestion,
  setCurrentQuestion,
} = candidateInterviewDetailSlice.actions;

export default candidateInterviewDetailSlice.reducer;