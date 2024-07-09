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
      //state.feedback = action.payload;
        const { payload } = action;
        state.feedback.hiringStatus = payload.hiringStatus ?? state.feedback.hiringStatus;
  
        // Update ratings if they're not null
        state.feedback.rating.problem_understanding = payload.rating.problem_understanding ?? state.feedback.rating.problem_understanding;
        state.feedback.rating.problem_solving = payload.rating.problem_solving ?? state.feedback.rating.problem_solving;
        state.feedback.rating.coding = payload.rating.coding ?? state.feedback.rating.coding;
        state.feedback.rating.optimization = payload.rating.optimization ?? state.feedback.rating.optimization;
        state.feedback.rating.debugging = payload.rating.debugging ?? state.feedback.rating.debugging;
        state.feedback.rating.time_management = payload.rating.time_management ?? state.feedback.rating.time_management;
  
        // Update performance details if they're not null
        state.feedback.performance.summary = payload.performance.summary.length ? payload.performance.summary : state.feedback.performance.summary;
        state.feedback.performance.positive = payload.performance.positive.length ? payload.performance.positive : state.feedback.performance.positive;
        state.feedback.performance.negative = payload.performance.negative.length ? payload.performance.negative : state.feedback.performance.negative;
        state.feedback.performance.suggestion = payload.performance.suggestion.length ? payload.performance.suggestion : state.feedback.performance.suggestion;
        state.feedback.performance.hints_needed = payload.performance.hints_needed ?? state.feedback.performance.hints_needed;
        state.feedback.performance.bugs_found = payload.performance.bugs_found ?? state.feedback.performance.bugs_found;
        state.feedback.performance.code_quality = payload.performance.code_quality ?? state.feedback.performance.code_quality;
      
    },
    // Other reducers can be added here if needed
  },
});

export const { updateFeedback } = feedbackSlice.actions;
export default feedbackSlice.reducer;
