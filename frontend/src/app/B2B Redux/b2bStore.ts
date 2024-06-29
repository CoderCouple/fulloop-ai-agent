// src/b2b/store.ts
import { configureStore } from "@reduxjs/toolkit";
import candidateSummaryReducer from './candidateSummarySlice';
// Import other reducers if needed...

const b2bStore = configureStore({
  reducer: {
    candidateSummary: candidateSummaryReducer,
    // Add other reducers here...
  },
});

export default b2bStore;
export type B2BRootState = ReturnType<typeof b2bStore.getState>;
export type B2BAppDispatch = typeof b2bStore.dispatch;
