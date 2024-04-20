import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../store";

export interface Solution {
  title: string;
  approach: string;
  code: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  pros: string[];
  cons: string[];
  language: string;
}
interface SolutionSet {
  yourSolution: Solution;
  otherSolutions: Solution[];
}

export interface SolutionState extends State {
  solutionSet: SolutionSet;
}

// Define the initial state using that type
const initialState: SolutionState = {
  stateName: "SolutionState",
  solutionSet: {
    yourSolution: {
      title: "",
      approach:
        "",
      pros: [],
      cons: [],
      code: "",
      language: "",
    },
    otherSolutions: [
      {
        title: "",
        approach:"",
        pros: [],
        cons: [],
        code: "",
        language: "",
      }
    ],
  },
};

function updateSolutionFields(existingSolution: Solution, newSolution: Partial<Solution>): Solution {
  const updatedSolution = { ...existingSolution };
  
  if (newSolution.title != null) updatedSolution.title = newSolution.title;
  if (newSolution.approach != null) updatedSolution.approach = newSolution.approach;
  if (newSolution.code != null) updatedSolution.code = newSolution.code;
  if (newSolution.timeComplexity != null) updatedSolution.timeComplexity = newSolution.timeComplexity;
  if (newSolution.spaceComplexity != null) updatedSolution.spaceComplexity = newSolution.spaceComplexity;
  if (newSolution.pros && newSolution.pros.length > 0) updatedSolution.pros = newSolution.pros;
  if (newSolution.cons && newSolution.cons.length > 0) updatedSolution.cons = newSolution.cons;
  if (newSolution.language != null) updatedSolution.language = newSolution.language;

  return updatedSolution;
}

export const solutionSlice = createSlice({
  name: 'solution',
  initialState,
  reducers: {
    updateYourSolution: (state, action: PayloadAction<Partial<Solution>>) => {
      state.solutionSet.yourSolution = updateSolutionFields(state.solutionSet.yourSolution, action.payload);
    },
    updateOtherSolutions: (state, action: PayloadAction<Array<Partial<Solution>>>) => {
      if (action.payload && action.payload.length > 0) {
        state.solutionSet.otherSolutions = state.solutionSet.otherSolutions.map((solution, index) => 
          action.payload[index] ? updateSolutionFields(solution, action.payload[index]) : solution
        );
      }
    },
  },
});

// Export the action creators
export const { updateYourSolution, updateOtherSolutions } =
  solutionSlice.actions;

// Export the reducer, to be used in the store configuration
export default solutionSlice.reducer;
