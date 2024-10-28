import axios from "axios";
import { ENV_MODES } from "@src/Shared/const";

const MODE = import.meta.env.VITE_MODE || "";
const isDevMode = MODE === ENV_MODES.DEV;

export const BACKEND_API_BASE_URL = isDevMode
  ? "https://api.fulloop.ai/v1"
  : "https://api.preptor.ai/v1";

export const CONTENT_TYPE = "application/json";

import { JobDetails } from "@src/Components/Client/Store/jobSlice";
import { CodingTabDataType } from "@src/Components/Client/CandidatePage/IndividualCandidateSummary";
import { FilterColumns } from "@src/Components/Client/Common/Enums";
import {
  CandidateSummary,
  setCandidateSummaries,
} from "@src/Components/Client/Store/candidateSummarySlice";
import { AppDispatch } from "@src/store/store";

interface CodingInterviewConvsersationResponse {
  result: CodingTabDataType;
  statusCode: number;
}

export const getCodingTabData = async (user_id: string) => {
  try {
    const response = await axios.get<CodingInterviewConvsersationResponse>(
      `${BACKEND_API_BASE_URL}/interview/conversation?candidateId=${user_id}`
    );
    return response.data.result;
  } catch (error) {
    console.error(`Unable to get coding tab data: ${error}`);
  }
};

// Type definitions
export interface PreScreeningScores {
  overall: number;
  subjectMatterExpertise: number;
  primarySkillLevel: number;
  resumeAuthenticity: number;
  communication: number;
  conceptClarity: number;
}

export interface PreScreeningFeedback {
  positives: string[];
  negatives: string[];
  overall: string;
  subjectMatterExpertise: string;
  primarySkillLevel: string;
  resumeAuthenticity: string;
  communication: string;
  conceptClarity: string;
}

export interface InterviewerScores {
  overall: number;
}

export interface InterviewerFeedback {
  overall: string;
}

export interface Evaluation {
  preScreeningScores: PreScreeningScores;
  preScreeningFeedback: PreScreeningFeedback;
  interviewerScores: InterviewerScores;
  interviewerFeedback: InterviewerFeedback;
}

export interface FollowUpQuestion {
  questionId: string;
  question: string;
  answer: string;
}

export interface Interview {
  questionId: string;
  question: string;
  questionSource: string;
  questionTags: string[];
  significanceFactor: number;
  answer: string;
  score: number;
  followUpQuestions: FollowUpQuestion[];
}

export interface PreScreenDetails {
  evaluation: Evaluation;
  interview: Interview[];
}

export interface InterviewerEvaluation {
  jobId: string;
  candidateId: string;
  evaluation: {
    scores: {
      overall: number;
    };
    feedbacks: {
      overall: string;
    };
    suspicion: string | null;
  };
}

export interface PreScreenDetailsResponse {
  result: {
    preScreenDetails: PreScreenDetails;
  };
  statusCode: number;
}

export interface SubmissionPostRequest {
  jobId: string;
  files: FileList;
}

export interface SubmissionPostResponse {
  result: string;
  statusCode: number;
}

// Fetch Pre-Screen Details
export const fetchPreScreenDetails = async (
  jobId: string,
  candidateId: string
): Promise<PreScreenDetailsResponse> => {
  try {
    const response = await axios.get<PreScreenDetailsResponse>(
      `${BACKEND_API_BASE_URL}/preScreen/details`,
      {
        params: { jobId: jobId, candidateId: candidateId },
      }
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Error fetching pre-screen details:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error", error);
    }
    throw error;
  }
};

// Post Bulk Upload
export const postBulkUpload = async (
  jobId: string,
  files: FileList
): Promise<SubmissionPostResponse> => {
  const formData = new FormData();
  for (let i = 0; i < files.length; i++) {
    formData.append("resumes", files[i]);
  }

  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/jobApplication/${jobId}/bulk`,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error: unknown) {
    console.error("Error uploading files:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error", error);
    }
    throw error;
  }
};

export const postCandidateApplication = async (
  jobId: string,
  file: File
): Promise<SubmissionPostResponse> => {
  const formData = new FormData();
  formData.append("resumes", file);
  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/jobApplication/${jobId}`,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error: unknown) {
    console.error("Error uploading file:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error", error);
    }
    throw error;
  }
};

export const fetchCandidateSummary = async (jobId: string) => {
  try {
    const response = await axios.get(
      `${BACKEND_API_BASE_URL}/jobApplication/summary`,
      {
        params: { jobId },
      }
    );
    if (response.status === 200) {
      return response.data.result.summary;
    } else {
      console.error("Failed to fetch job applications", response.status);
    }
  } catch (error: unknown) {
    console.error("Error fetching job applications:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error:", error);
    }
  }
};

export const generateResumeScores = async (jobId: string) => {
  try {
    const response = await axios.post(
      `${BACKEND_API_BASE_URL}/resume/${jobId}/evaluate`
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Failed to generate scores:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error:", error);
    }
    throw new Error(`Failed to generate scores: ${(error as Error).message}`);
  }
};

export const generatePreScreenScores = async (jobId: string) => {
  try {
    const response = await axios.post(
      `${BACKEND_API_BASE_URL}/preScreen/${jobId}/evaluate`
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Failed to generate scores:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error:", error);
    }
    throw new Error(`Failed to generate scores: ${(error as Error).message}`);
  }
};

export const generateCodingScores = async (jobId: string) => {
  try {
    const response = await axios.post(
      `${BACKEND_API_BASE_URL}/coding/${jobId}/evaluate`
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Failed to generate scores:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error", error);
    }
    throw new Error(`Failed to generate scores: ${(error as Error).message}`);
  }
};

// Make PUT Request for JOB STATUS Change

interface UpdateStatusResponse {
  result: string;
  statusCode: number;
}

export const updateCandidateStatusApi = async (
  jobId: string,
  candidateIds: string[],
  newStatus: string
): Promise<UpdateStatusResponse> => {
  const options = {
    method: "PUT",
    url: `${BACKEND_API_BASE_URL}/jobApplication/${jobId}/updateStatus`,
    headers: {
      "Content-Type": "application/json",
    },
    data: {
      candidateIds,
      newStatus,
    },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error: unknown) {
    console.error("Error updating candidate status:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error:", error);
    }
    throw error;
  }
};

export const fetchResume = async (candidateId: string, jobId: string) => {
  try {
    const response = await axios.get<{
      result: { preSignedUrl: string };
      statusCode: number;
    }>(`${BACKEND_API_BASE_URL}/resume/preSignedUrl`, {
      params: {
        jobId: jobId,
        candidateId: candidateId,
      },
    });
    return response;
  } catch (error: unknown) {
    console.error("Could not fetch resume:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error:", error);
    }
    throw error;
  }
};

export const saveInterviewerEvaluation = async (
  evaluationData: InterviewerEvaluation
): Promise<void> => {
  try {
    await axios.post(
      `${BACKEND_API_BASE_URL}/preScreen/interviewer/evaluation`,
      evaluationData
    );
  } catch (error: unknown) {
    console.error("Error saving interviewer evaluation:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error:", error);
    }
    throw error;
  }
};

export interface StartInterviewRequest {
  clientId: string;
}

export interface StartInterviewResponse {
  data: { result: string; statusCode: number };
}

export const startInterviewApi = async (
  interviewCode: string,
  startInterviewRequest: StartInterviewRequest
): Promise<StartInterviewResponse> => {
  const options = {
    method: "PUT",
    url: `${BACKEND_API_BASE_URL}/interview/${interviewCode}/start`,
    headers: {
      "Content-Type": CONTENT_TYPE,
    },
    data: startInterviewRequest,
  };

  try {
    return await axios.request(options);
  } catch (error) {
    console.error("Error while starting the interview", error);
    throw error;
  }
};

export interface EndInterviewRequest {
  clientId: string;
}

export interface EndInterviewResponse {
  data: { result: string; statusCode: number };
}

export const endInterviewApi = async (
  interviewCode: string,
  endInterviewRequest: EndInterviewRequest
): Promise<EndInterviewResponse> => {
  const options = {
    method: "PUT",
    url: `${BACKEND_API_BASE_URL}/interview/${interviewCode}/end`,
    headers: {
      "Content-Type": CONTENT_TYPE,
    },
    data: endInterviewRequest,
  };

  try {
    return await axios.request(options);
  } catch (error) {
    console.error("Error while ending the interview", error);
    throw error;
  }
};

export interface InterviewCodeAndStatus {
  interviewCode: string;
  interviewType: string;
  jobId: string;
  candidateId: string;
  status: string;
}

export interface getInterviewCodesAndStatusResponse {
  interviews: InterviewCodeAndStatus[];
}

export const getInterviewCodesAndStatusApi = async (
  jobId: string,
  candidateId: string
): Promise<getInterviewCodesAndStatusResponse> => {
  try {
    const response = await axios.get(
      `${BACKEND_API_BASE_URL}/interview/candidateInterviews`,
      { params: { jobId, candidateId } }
    );
    return {
      interviews: response.data.result.interviews,
    };
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};

export interface getJobDetailsResponse {
  jobs: JobDetails[];
}

export const getJobDetailsApi = async (
  clientId: string
): Promise<getJobDetailsResponse> => {
  try {
    const response = await axios.get(`${BACKEND_API_BASE_URL}/job/`, {
      params: { clientId },
    });
    return {
      jobs: response.data.result.jobs,
    };
  } catch (error) {
    console.error("Error fetching Job Details", error);
    throw error;
  }
};

// POST A NEW JOB
export interface JobPostResponse {}

export const postJobDetails = async (
  jobDetails: JobDetails
): Promise<JobPostResponse> => {
  const jobData = {
    clientId: jobDetails.clientId,
    title: jobDetails.title,
    employmentType: jobDetails.employmentType,
    workplaceType: jobDetails.workplaceType,
    workLevel: jobDetails.workLevel,
    role: jobDetails.role,
    location: jobDetails.location,
    yearsOfExperience: jobDetails.yearsOfExperience,
    salary: jobDetails.salary,
    additionalSkills: jobDetails.additionalSkills,
    topSkillRequired: jobDetails.topSkillRequired,
    jobDescription: jobDetails.jobDescription,
    requirements: jobDetails.requirements,
  };

  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/job/`,
    headers: {
      "Content-Type": "application/json",
    },
    data: jobData,
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error: unknown) {
    console.error("Error saving job details:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error", error);
    }
    throw error;
  }
};

// EDIT A JOB

export interface JobUpdateResponse {
  success: boolean;
  message: string;
}

export const updateJobDetailsApi = async (
  jobId: string,
  jobDetails: Partial<JobDetails>
): Promise<JobUpdateResponse> => {
  const jobData = {
    clientId: jobDetails.clientId,
    title: jobDetails.title,
    employmentType: jobDetails.employmentType,
    workplaceType: jobDetails.workplaceType,
    workLevel: jobDetails.workLevel,
    role: jobDetails.role,
    location: jobDetails.location,
    yearsOfExperience: jobDetails.yearsOfExperience,
    salary: jobDetails.salary,
    additionalSkills: jobDetails.additionalSkills,
    topSkillRequired: jobDetails.topSkillRequired,
    jobDescription: jobDetails.jobDescription,
    requirements: jobDetails.requirements,
  };

  const options = {
    method: "PUT",
    url: `${BACKEND_API_BASE_URL}/job/${jobId}`,
    headers: {
      "Content-Type": "application/json",
    },
    data: jobData,
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error: unknown) {
    console.error("Error updating job details:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error", error);
    }
    throw error;
  }
};

export const fetchPreSignedUrl = async (
  jobId: string,
  candidateId: string,
  interviewType: string
): Promise<string> => {
  try {
    const response = await axios.get(
      `${BACKEND_API_BASE_URL}/interview/preSignedUrl`,
      {
        params: {
          jobId,
          candidateId,
          interviewType,
        },
      }
    );
    if (response.status === 200) {
      return response.data.result.preSignedUrl;
    } else {
      throw new Error("Failed to fetch pre-signed URL");
    }
  } catch (error) {
    console.error("Error fetching pre-signed URL:", error);
    throw error;
  }
};

// POST API FILTER AND SORT
export interface FilterCondition {
  filterColumn: string;
  filterOperator: string;
  firstValue: string;
  secondValue?: string;
}

export interface JobApplicationSummaryRequest {
  jobId: string;
  statuses: string[];
  filterConditions?: FilterCondition[];
  sortColumn?: string;
  sortOrder?: string;
}

export const postJobApplicationSummary = async (
  jobId: string,
  requestData: {
    statuses: string[];
    filterConditions: {
      filterColumn: FilterColumns;
      filterOperator: string;
      firstValue: string;
      secondValue?: string;
    }[];
    sortColumn: FilterColumns;
    sortOrder: string;
  }
) => {
  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/jobApplication/summary/${jobId}`,
    data: requestData,
  };

  try {
    const response = await axios.request(options);
    return response.data.result;
  } catch (error: unknown) {
    console.error("Error fetching job application summaries:", error);
    throw error;
  }
};

export interface CandidateSearchRequest {
  query: string;
  role?: string;
  company?: string[];
  skills?: string[];
  university?: string[];
  highestDegree?: string;
  namespace?: string;
  jobId?: string;
  topK?: number;
}

export interface CandidateSearchResponse {
  result: {
    searchResults: CandidateSummary[];
  };
  statusCode: number;
}

export const postCandidateSearch = async (
  dispatch: AppDispatch,
  payload: CandidateSearchRequest
) => {
  try {
    const response = await axios.post<CandidateSearchResponse>(
      `${BACKEND_API_BASE_URL}/search`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    dispatch(setCandidateSummaries(response.data.result.searchResults));
  } catch (error) {
    console.error(error);
  }
};