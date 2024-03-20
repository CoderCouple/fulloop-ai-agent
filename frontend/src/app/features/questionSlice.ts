import { createSlice, PayloadAction } from '@reduxjs/toolkit';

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
  yourSolution: Solution | undefined;
  otherSolutions: Solution[] | undefined;
}

interface QuestionsState {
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
    companyTags: ["Tier A", "MAANG"],
    yourSolution:  {
      approach: "",
      code: "",
      timeComplexity: "",
      spaceComplexity: "",
      pros: [],
      cons: [],
      language: "",
    },
    otherSolutions:[],
  }
}

export const questionsSlice = createSlice({
  name: 'question',
  initialState,
  reducers: {
    updateQuestion: (state, action: PayloadAction<Question>) => {
      state.question = action.payload;
    },
    updateYourSolution: (state, action: PayloadAction<Solution>) => {
      state.question.yourSolution = action.payload
    },
    updateOtherSolutions: (state, action: PayloadAction<Solution[]>) => {
      state.question.otherSolutions = action.payload
    }
  },
});

// Export the action creators
export const { updateQuestion, updateYourSolution,  updateOtherSolutions} = questionsSlice.actions;

// Export the reducer, to be used in the store configuration
export default questionsSlice.reducer;
