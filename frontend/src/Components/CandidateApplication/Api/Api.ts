import { BACKEND_URL } from "@src/Shared/const";
import axios from "axios";

export interface JobDetail {
  jobId: string;
  clientId: string;
  title: string;
  employmentType: string;
  workplaceType: string;
  workLevel: string;
  role: string;
  location: Location;
  yearsOfExperience: number;
  salary: Salary;
  status: string;
  requiredSkills: string[];
  additionalSkills: string[];
  topSkillRequired: string;
  jobDescription: string;
  requirements: string[];
  createdAt: string;
  statistics: Statistics;
};

export interface Location {
    city: string;
    state: string;
    country: string;
  };

export interface Salary {
    type: string;
    minAmount: number;
    maxAmount: string;
    frequency: string;
  };

export interface Statistics
{
      applied: number;
      rejected: number;
      resumeReviewed: number;
      preScreenRequested: number;
      preScreenCompleted: number;
      codingInterviewRequested: number;
      codingInterviewCompleted: number;
      shortlisted: number;
    };

export interface JobDetailResponse {
  result: JobDetail;
  statusCode: number;
}

export const getJobDetail = async (jobId: string) => {
  try {
    const response = await axios.get<JobDetailResponse>(
      `${BACKEND_URL}/job/${jobId}`
    );
    if (response.data.statusCode !== 200) {
      throw new Error("Error fetching job details");
    }
    return response.data.result;
  } catch (error) {
    throw new Error("Error fetching job details");
  }
};
