// src/b2b/store.ts
import { configureStore } from "@reduxjs/toolkit";
import candidateSummaryReducer from './candidateSummarySlice';
import jobReducer from './jobSlice';
import clientReducer from './clientSlice';
import stateMiddleware from "../stateMiddleware";
import modeMiddleware from "../modeMiddleware";
// Import other reducers if needed...

export interface State {
  stateName: string
}

const b2bStore = configureStore({
  reducer: {
    job: jobReducer,
    client: clientReducer,
    candidateSummary: candidateSummaryReducer,
    // Add other reducers here...
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware()
  .concat(stateMiddleware)
  .concat(modeMiddleware)
});

export default b2bStore;
export type B2BRootState = ReturnType<typeof b2bStore.getState>;
export type B2BAppDispatch = typeof b2bStore.dispatch;
