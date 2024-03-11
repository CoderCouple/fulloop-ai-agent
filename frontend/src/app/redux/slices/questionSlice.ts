import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Define a type for the question slice state
interface TestCase {
  input: string;
  output: string;
}

interface Question {
  text: string;
  tags: string[];
  difficultyLevel: string;
  testCases: TestCase[];
  examples: string[];
  functionSignature: string;
  avgTimeToSolve: number;
  idealComplexity: string;
  companyTags: string[];
  solutions: string[];
  approach: string;
  code: string;
  complexity: string;
  pros: string[];
  cons: string[];
  language: string;
}

interface QuestionsState {
  questions: Question[];
}

// Define the initial state using that type
const initialState: QuestionsState = {
  questions: [],
}

export const questionsSlice = createSlice({
  name: 'questions',
  initialState,
  reducers: {
    updateQuestions: (state, action: PayloadAction<Question[]>) => {
      state.questions = action.payload;
    },
    // You can also add more reducers here if you need to handle more actions
  },
});

// Export the action creators
export const { updateQuestions } = questionsSlice.actions;

// Export the reducer, to be used in the store configuration
export default questionsSlice.reducer;
