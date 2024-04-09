import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../store";

export interface Feedback {
  hiringStatus: string;
  rating: {
    problem_understanding: number;
    problem_solving: number;
    coding: number;
    optimization: number;
    debugging: number;
    time_management: number;
  };
  performance: {
    summary: string[];
    positive: string[];
    negative: string[];
    suggestion: string[];
    hints_needed: number;
    bugs_found: number;
    code_quality: string;
  };
}

export interface FeedbackState extends State  {
  feedback: Feedback;
}

export const initialState: FeedbackState = {
  feedback: {
    hiringStatus: "",
    rating: {
      problem_understanding: 0,
      problem_solving: 0,
      coding: 0,
      optimization: 0,
      debugging: 0,
      time_management: 0,
    },
    performance: {
      summary: [],
      positive: [],
      negative: [],
      suggestion: [],
      hints_needed: 0,
      bugs_found: 0,
      code_quality: "",
    },
  },
  stateName: "FeedbackState"
};

export const feedbackSlice = createSlice({
  name: "feedback",
  initialState,
  reducers: {
    updateFeedback: (state, action: PayloadAction<Feedback>) => {
      state.feedback = action.payload;
    },
    // Other reducers can be added here if needed
  },
});

export const { updateFeedback } = feedbackSlice.actions;
export default feedbackSlice.reducer;
