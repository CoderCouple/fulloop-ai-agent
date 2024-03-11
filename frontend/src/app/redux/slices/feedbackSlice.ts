import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Feedback {
  rating: number;
  hiringStatus: string;
  description: string;
  title: string;
  summary: string;
  positive: string[];
  negative: string[];
  details: string;
  suggestions: string[];
}

interface FeedbackState {
  feedback: Feedback;
}

const initialState: FeedbackState = {
  feedback: {
    rating: 0,
    hiringStatus: '',
    description: '',
    title: '',
    summary: '',
    positive: [],
    negative: [],
    details: '',
    suggestions: [],
  },
};

export const feedbackSlice = createSlice({
  name: 'feedback',
  initialState,
  reducers: {
    updateFeedback: (state,
        action: PayloadAction<Feedback>) => {
            state.feedback = action.payload;
        },
            // Other reducers can be added here if needed
        },
    });

export const { updateFeedback } = feedbackSlice.actions;
export default feedbackSlice.reducer;
