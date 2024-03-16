import { configureStore } from "@reduxjs/toolkit";
import sessionReducer from "./features/sessionSlice";
import feedbackReducer from "./features/feedbackSlice";
import questionReducer from "./features/questionSlice";
import userReducer from "./features/userSlice";

// Import other reducers...

const store = configureStore({
  reducer: {
    session: sessionReducer,
    feedback: feedbackReducer,
    question: questionReducer,
    user: userReducer,

    // Add other reducers here...
  },
});

export default store;
export type IRootState = ReturnType<typeof store.getState>;
