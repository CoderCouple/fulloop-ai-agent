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
