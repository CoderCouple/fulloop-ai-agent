import { BACKEND_URL } from "@src/Shared/const";
import axios from "axios";

interface InterviewDetailsResponse {
  result: {
    interviewType: string;
    jobId: string;
    candidateId: string;
    status: string;
  };
  statusCode: number;
}

export const getCandidateInterviewDetails = async (code: string) => {
  try {
    const response = await axios.get<InterviewDetailsResponse>(
      `${BACKEND_URL}/interview/details?interviewCode=${code}`
    );
    if (response.data.statusCode !== 200) {
      throw new Error("get candidate id error");
    }
    return response.data.result;
  } catch (error) {
    throw new Error("get candidate id error");
  }
};

export const startInterviewApi = async (
  candidateId: string,
  interviewCode: string
) => {
  try {
    return await axios.put(`${BACKEND_URL}/interview/${interviewCode}/start`, {
      candidateId,
    });
  } catch (error) {
    console.error("Start interview error");
  }
};

export const endInterviewApi = async (
  candidateId: string,
  interviewCode: string
) => {
  try {
    return await axios.put(`${BACKEND_URL}/interview/${interviewCode}/end`, {
      candidateId,
    });
  } catch (error) {
    console.error("End interview error");
  }
};

export interface CandidateDetails {
  candidateId: string;
  clerkUserId: string;
  jobId: string;
}

export interface CandidateDetailsResponse {
  result: CandidateDetails;
  statusCode: number;
}

export const getCandidateDetails = async (clerkUserId: string) => {
  try {
    const response = await axios.get<CandidateDetailsResponse>(
      `${BACKEND_URL}/candidate`,
      { params: { clerkUserId } }
    );
    if (response.data.statusCode !== 200) {
      throw new Error("Error fetching candidate details");
    }
    return response.data.result;
  } catch (error) {
    throw new Error("Error fetching candidate details");
  }
};

export interface PostCandidateResumeResponse {
  result: string;
  statusCode: number;
}

export interface PostCandidateResumeRequest {
  jobId: string;
  candidateId: string;
  resumes?: File;
}

export const postCandidateResume = async (
  jobId: string,
  candidateId: string,
  resume?: File
): Promise<PostCandidateResumeResponse> => {
  const postRequestData: PostCandidateResumeRequest = {
    jobId: jobId,
    candidateId: candidateId,
    resumes: resume,
  };
  const options = {
    method: "POST",
    url: `${BACKEND_URL}/candidate/resume`,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: postRequestData,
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
