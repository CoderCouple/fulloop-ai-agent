// src/features/jobSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../b2bStore";

export interface JobDetails {
  id: string;
  jobTitle: string;
  status: string;
  jobSummary: string;
  employmentType: string;
  requiredSkills: string[];
  workplaceType: string;
  role: string;
  workLevel: string;
  location: string;
  salary: number;
  frequency: string;
  applied: number;
  shortlisted: number;
  interviewed: number;
  rejected: number;
  yearsOfExperience: number;
  postTime: number;
  requirements: string[];
}

export interface JobState extends State {
  jobDetails: JobDetails[];
}

const initialJobState: JobState = {
  stateName: "JobState",
  jobDetails: [
    {
      id: "123",
      jobTitle: "Software Engineer",
      status: "Published",
      jobSummary:
        "Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months.",
      employmentType: "Full-Time",
      requiredSkills: ["JavaScript", "React", "Node.js"],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid Level",
      location: "California, USA",
      salary: 120000,
      frequency: "Yearly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 3,
      postTime: 4,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
      ],
    },
    // Add more job details here...
  ],
};

export const jobSlice = createSlice({
  name: "job",
  initialState: initialJobState,
  reducers: {
    setJobDetails: (state, action: PayloadAction<JobDetails[]>) => {
      state.jobDetails = action.payload;
    },
  },
});

export const { setJobDetails } = jobSlice.actions;
export default jobSlice.reducer;
export { initialJobState };
