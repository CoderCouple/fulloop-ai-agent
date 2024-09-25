import { configureStore } from "@reduxjs/toolkit";
import sessionReducer from "./features/sessionSlice";
import feedbackReducer from "./features/feedbackSlice";
import questionReducer from "./features/questionSlice";
import solutionReducer from "./features/solutionSlice";
import userReducer from "./features/userSlice";
import userTypeReducer from "./features/userTypeSlice";
import candidateInterviewDetailReducer from "../Components/Candidate/Prescreen/Redux/candidateInterviewDetailSlice";
import stateMiddleware from "./stateMiddleware";
import modeMiddleware from "./modeMiddleware";
import jobReducer from "./features/jobSlice";
import candidateSummaryReducer from "./features/candidateSummarySlice";
import preScreenDetailReducer from "./features/PreScreenDetailSlice";

// Import other reducers...

export interface State {
  stateName: string;
}

export interface ExtendedState<T extends State> {
  state: T;
  userId: string;
  sessionId: string;
}

const store = configureStore({
  reducer: {
    session: sessionReducer,
    feedback: feedbackReducer,
    question: questionReducer,
    solution: solutionReducer,
    user: userReducer,
    userType: userTypeReducer,
    candidateInterviewDetail: candidateInterviewDetailReducer,
    job: jobReducer,
    candidateSummary: candidateSummaryReducer,
    preScreenDetail: preScreenDetailReducer,
    // Add other reducers here...
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(stateMiddleware).concat(modeMiddleware),
});

export default store;
export type IRootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
