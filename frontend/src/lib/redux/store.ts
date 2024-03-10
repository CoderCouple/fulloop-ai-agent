import { configureStore } from '@reduxjs/toolkit';
import sessionReducer from './slices/sessionSlice';
import feedbackReducer from './slices/feedbackSlice';
import questionReducer from './slices/questionSlice';
import userReducer from './slices/userSlice';

// Import other reducers...

const store = configureStore({
  reducer: {
    session: sessionReducer,
    feedback: feedbackReducer,
    question: questionReducer,
    user: userReducer
    // Add other reducers here...
  },
});

export default store;
