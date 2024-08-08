// src/features/jobSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";

export interface Analytics {
  applied: number;
  shortlisted: number;
  rejected: number;
  resumeReviewed: number;
  preScreenRequested: number;
  preScreenCompleted: number;
  codingInterviewRequested: number;
  codingInterviewCompleted: number;
}

export interface JobLocation {
  city?: string;
  state?: string;
  country?: string;
}

export interface Salary {
  type?: string;
  minAmount?: number;
  maxAmount?: number;
  frequency?: string;
}

export interface JobDetails {
  jobId: string;
  clientId?: string;
  title: string;
  status: string;
  jobDescription: string;
  employmentType: string;
  requiredSkills: string[];
  additionalSkills?: string[];
  topSkillRequired?: string;
  workplaceType: string;
  role: string;
  workLevel: string;
  location: JobLocation;
  salary: Salary;
  applied: number;
  shortlisted: number;
  interviewed: number;
  rejected: number;
  yearsOfExperience: number;
  requirements: string[];
  createdAt?: string;
  statistics: Analytics;
}

export interface JobState extends State {
  jobDetails: JobDetails[];
  isGodModeOn: boolean;
  selectedJobId: string;
}

const initialJobState: JobState = {
  stateName: "JobState",
  isGodModeOn: false,
  jobDetails: [],
  selectedJobId: "",
};
const initialJobStateGodMode: JobState = {
  stateName: "JobState",
  isGodModeOn: true,
  jobDetails: [],
  selectedJobId: "",
};

export const jobSlice = createSlice({
  name: "job",
  initialState: initialJobState,
  reducers: {
    setJobDetails: (state, action: PayloadAction<JobDetails[]>) => {
      state.jobDetails = action.payload;
      state.selectedJobId = state.jobDetails[0].jobId
      
    },
    setJobId: (state, action: PayloadAction<string>) => {
      state.selectedJobId = action.payload;
    },

    addJobAppliedCount(
      state,
      action: PayloadAction<{
        jobId: string;
        addCount: number;
      }>
    ) {
      const job = state.jobDetails.find(
        (job) => job.jobId === action.payload.jobId
      );
      if (job) {
        job.statistics.applied =
          job.statistics.applied + action.payload.addCount;
      }
    },
    updateJobDetails: (state, action: PayloadAction<JobDetails>) => {
      const index = state.jobDetails.findIndex(
        (job) => job.jobId === action.payload.jobId
      );
      if (index !== -1) {
        state.jobDetails[index] = action.payload;
      }
    },
    appendInternalToJobIds(state) {
      state.jobDetails = state.jobDetails.map((job) => {
        if (!job.jobId.startsWith("internal_")) {
          return { ...job, jobId: `internal_${job.jobId}` };
        }
        return job;
      });
    },

    addNewJob: (state, action: PayloadAction<JobDetails>) => {
      state.jobDetails.push(action.payload);
    },
    setGodMode: (state, action: PayloadAction<boolean>) => {
      state.isGodModeOn = action.payload;
      state.jobDetails = action.payload
        ? initialJobStateGodMode.jobDetails
        : initialJobState.jobDetails;
    },
  },
});

export const {
  setJobDetails,
  setJobId,
  updateJobDetails,
  appendInternalToJobIds,
  addJobAppliedCount,
  addNewJob,
  setGodMode,
} = jobSlice.actions;
export default jobSlice.reducer;
export { initialJobState };
