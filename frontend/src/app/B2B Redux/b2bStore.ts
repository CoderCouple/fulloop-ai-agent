// src/b2b/store.ts
import { configureStore } from "@reduxjs/toolkit";
import jobApplicationReducer from './jobApplicationSlice';
// Import other reducers if needed...

const b2bStore = configureStore({
  reducer: {
    jobApplication: jobApplicationReducer,
    // Add other reducers here...
  },
});

export default b2bStore;
export type B2BRootState = ReturnType<typeof b2bStore.getState>;
export type B2BAppDispatch = typeof b2bStore.dispatch;
