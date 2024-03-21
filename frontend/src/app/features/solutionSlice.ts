import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Solution {
  approach: string;
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
  pros: string[];
  cons: string[];
  language: string;
}
interface SolutionSet {
    yourSolution: Solution
    otherSolutions: Solution[]
}

interface SolutionState {
  solutionSet: SolutionSet;
}

// Define the initial state using that type
const initialState: SolutionState = {
  solutionSet: {
    yourSolution: {
      approach: "",
      code: "",
      timeComplexity: "",
      spaceComplexity: "",
      pros: [],
      cons: [],
      language: "",
    },
    otherSolutions: [],
  },
};

export const solutionSlice = createSlice({
  name: "question",
  initialState,
  reducers: {
    updateYourSolution: (state, action: PayloadAction<Solution>) => {
      state.solutionSet.yourSolution = action.payload;
    },
    updateOtherSolutions: (state, action: PayloadAction<Solution[]>) => {
      state.solutionSet.otherSolutions = action.payload;
    },
  },
});

// Export the action creators
export const {  updateYourSolution, updateOtherSolutions } =
  solutionSlice.actions;

// Export the reducer, to be used in the store configuration
export default solutionSlice.reducer;
