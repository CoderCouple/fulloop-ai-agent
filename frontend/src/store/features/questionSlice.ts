import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../store";

export interface Question {
  questionDescription: string;
  difficultyLevel: string;
  questionType: string;
  skeletonCode: string;
  avgTimeToSolve: number;
  idealTimeComplexity: string;
  idealSpaceComplexity: string;
  companyTags: string[];
}

export interface QuestionsState extends State {
  question: Question;
}

// Define the initial state using that type
const initialState: QuestionsState = {
  question: {
    questionDescription: "",
    difficultyLevel: "",
    questionType: "",
    skeletonCode: "",
    avgTimeToSolve: 30,
    idealTimeComplexity: "",
    idealSpaceComplexity: "",
    companyTags: ["Tier A"],
  },
  stateName: "QuestionState",
};

export const questionsSlice = createSlice({
  name: "question",
  initialState,
  reducers: {
    updateQuestion: (state, action: PayloadAction<Partial<Question>>) => {
      const {
        questionDescription,
        difficultyLevel,
        questionType,
        skeletonCode,
        avgTimeToSolve,
        idealTimeComplexity,
        idealSpaceComplexity,
        companyTags,
      } = action.payload;

      // Update fields individually only if they are provided in the action payload
      if (questionDescription !== undefined) state.question.questionDescription = questionDescription;
      if (difficultyLevel !== undefined) state.question.difficultyLevel = difficultyLevel;
      if (questionType !== undefined) state.question.questionType = questionType;
      if (skeletonCode !== undefined) state.question.skeletonCode = skeletonCode;
      if (avgTimeToSolve !== undefined) state.question.avgTimeToSolve = avgTimeToSolve;
      if (idealTimeComplexity !== undefined) state.question.idealTimeComplexity = idealTimeComplexity;
      if (idealSpaceComplexity !== undefined) state.question.idealSpaceComplexity = idealSpaceComplexity;
      if (companyTags !== undefined) state.question.companyTags = companyTags;
    },
  },
});

// Export the action creators
export const { updateQuestion } = questionsSlice.actions;

// Export the reducer, to be used in the store configuration
export default questionsSlice.reducer;
