import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../store";

export interface Solution {
  approach: string;
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
  pros: string[];
  cons: string[];
  language: string;
}

export interface Question {
  questionDescription: string;
  difficultyLevel: string;
  questionType:string;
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
  stateName : "QuestionState"
}

export const questionsSlice = createSlice({
  name: 'question',
  initialState,
  reducers: {
    updateQuestion: (state, action: PayloadAction<Question>) => {
      state.question = action.payload;
    },
  },
});

// Export the action creators
export const { updateQuestion} = questionsSlice.actions;

// Export the reducer, to be used in the store configuration
export default questionsSlice.reducer;
