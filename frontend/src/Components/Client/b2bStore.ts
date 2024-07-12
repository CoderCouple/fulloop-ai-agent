// src/b2b/store.ts
import { configureStore } from "@reduxjs/toolkit";
import candidateSummaryReducer from "./Store/candidateSummarySlice";
import jobReducer from "./Store/jobSlice";
import clientReducer from "./Store/clientSlice";
import preScreenInterviewDetailReducer from "./PreScreenInterview/Redux/preScreenInterviewDetailSlice";

export interface State {
  stateName: string;
}

const b2bStore = configureStore({
  reducer: {
    job: jobReducer,
    client: clientReducer,
    candidateSummary: candidateSummaryReducer,
    preScreenInterviewDetail: preScreenInterviewDetailReducer,
    // Add other reducers here...
  },
});

export default b2bStore;
export type B2BRootState = ReturnType<typeof b2bStore.getState>;
export type B2BAppDispatch = typeof b2bStore.dispatch;
