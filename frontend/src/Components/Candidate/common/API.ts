import axios from "axios";
import { BACKEND_API_BASE_URL } from "@src/Components/Client/api/API";

interface InterviewDetailsResponse {
  result: {
    interviewType: string;
    jobId: string;
    candidateId: string;
    status: string;
  };
  statusCode: number;
}

export const getCandidateId = async (code: string) => {
  try {
    const response = await axios.get<InterviewDetailsResponse>(
      `${BACKEND_API_BASE_URL}/interview/details?interviewCode=${code}`
    );
    if (response.data.statusCode !== 200) {
      throw new Error("get candidate id error");
    }
    return response.data.result.candidateId;
  } catch (error) {
    throw new Error("get candidate id error");
  }
};

export const endCodingInterview = async (
  candidateId: string,
  interviewCode: string
) => {
  try {
    await axios.put(`${BACKEND_API_BASE_URL}/interview/${interviewCode}/end`, {
      candidateId,
    });
  } catch (error) {
    console.error("End interview error");
  }
};
