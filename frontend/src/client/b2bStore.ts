// src/b2b/store.ts
import { configureStore } from "@reduxjs/toolkit";
import candidateSummaryReducer from "./redux/candidateSummarySlice";
import jobReducer from "./redux/jobSlice";
import clientReducer from "./redux/clientSlice";
// Import other reducers if needed...

export interface State {
  stateName: string;
}

const b2bStore = configureStore({
  reducer: {
    job: jobReducer,
    client: clientReducer,
    candidateSummary: candidateSummaryReducer,
    // Add other reducers here...
  },
});

export default b2bStore;
export type B2BRootState = ReturnType<typeof b2bStore.getState>;
export type B2BAppDispatch = typeof b2bStore.dispatch;
