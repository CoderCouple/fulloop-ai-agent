// src/features/clientSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { initialJobState } from "./jobSlice";
import { initialCandidateSummaryState } from "./candidateSummarySlice";
import { JobDetails } from "./jobSlice";
import { CandidateSummary } from "./candidateSummarySlice";
import { State } from "../b2bStore";

export interface Client extends State {
  client_id: string;
  client_name: string;
  location: string;
  jobDetails: JobDetails[];
  candidateSummaries: CandidateSummary[];
}

const initialClientState: Client = {
  stateName: "ClientState",
  client_id: "client_eBay",
  client_name: "Example Client",
  location: "Example Location",
  jobDetails: initialJobState.jobDetails,
  candidateSummaries: initialCandidateSummaryState.candidateSummaries,
};

export const clientSlice = createSlice({
  name: "client",
  initialState: initialClientState,
  reducers: {
    setClientDetails: (state, action: PayloadAction<Client>) => {
      state.client_id = action.payload.client_id;
      state.client_name = action.payload.client_name;
      state.location = action.payload.location;
    },
    setJobDetails: (state, action: PayloadAction<JobDetails[]>) => {
      state.jobDetails = action.payload;
    },
    setCandidateSummaries: (
      state,
      action: PayloadAction<CandidateSummary[]>
    ) => {
      state.candidateSummaries = action.payload;
    },
    setClientId: (
      state,
      action: PayloadAction<string>
    ) => {
      state.client_id = action.payload
    }
  },
});

export const { setClientDetails, setJobDetails, setCandidateSummaries, setClientId } =
  clientSlice.actions;
export default clientSlice.reducer;
