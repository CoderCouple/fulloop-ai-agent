import { configureStore } from "@reduxjs/toolkit";
import candidateSummaryReducer from "./Store/candidateSummarySlice";
import jobReducer from "./Store/jobSlice";
import clientReducer from "./Store/clientSlice";
import preScreenInterviewDetailReducer from "./PreScreenInterview/Redux/preScreenInterviewDetailSlice";
import preScreenDetailReducer from './Store/PreScreenDetailSlice';

export interface State {
  stateName: string;
}

const b2bStore = configureStore({
  reducer: {
    job: jobReducer,
    client: clientReducer,
    candidateSummary: candidateSummaryReducer,
    preScreenInterviewDetail: preScreenInterviewDetailReducer,
    preScreenDetail: preScreenDetailReducer,
  },
});

export default b2bStore;
export type B2BRootState = ReturnType<typeof b2bStore.getState>;
export type B2BAppDispatch = typeof b2bStore.dispatch;
