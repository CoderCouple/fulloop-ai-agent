import axios from "axios";
import { BACKEND_API_BASE_URL } from "../../api/API";
import { CONTENT_TYPE } from "../Const";

export type InterviewDetailsResponse = {
  interviewDetails: {
    status: string;
    currentParentQuestionId: string;
    interview: {
      questionId: string;
      question: string;
      questionSource: string;
      questionTags: string[];
      answer: string;
      followUpQuestions: {
        questionId: string;
        question: string;
        answer: string;
      }[];
    }[];
    unansweredQuestions: {
      questionId: string;
      question: string;
      questionSource: string;
      questionTags: string[];
    }[];
  };
};

type getInterviewDetailsResponse = {
  data: InterviewDetailsResponse;
  statusCode: number;
};

export const getInterviewDetailsApi = async (
  interviewCode: string
): Promise<getInterviewDetailsResponse> => {
  try {
    const response = await axios.get(
      `${BACKEND_API_BASE_URL}/preScreen/interviewDetails`,
      { params: { interviewCode } }
    );
    return {
      data: response.data.result,
      statusCode: response.status,
    };
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};

export interface askQuestionRequest {
  [x: string]: any;
  interviewCode: string;
  questionId: string;
  question: string;
  parentQuestionId?: string;
}

export const askQuestionApi = async (
  askQuestionRequest: askQuestionRequest
): Promise<askQuestionRequest> => {
  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/preScreen/question/ask`,
    headers: {
      "Content-Type": CONTENT_TYPE,
    },
    data: askQuestionRequest,
  };

  try {
    return await axios.request(options);
  } catch (error) {
    console.error("Error while asking the question", error);
    throw error;
  }
};

export interface saveAnswerRequest {
  [x: string]: any;
  interviewCode: string;
  questionId: string;
  question: string;
  parentQuestionId?: string;
}

export interface SaveAnswerGetFollowUpQuestionResponse {
  [x: string]: any;
  result: {
    followUpQuestions: {
      questionId: string;
      question: string;
    }[];
  };
  statusCode: number;
}

export const saveAnswerGetFollowUpQuestionApi = async (
  saveAnswerRequest: saveAnswerRequest
): Promise<SaveAnswerGetFollowUpQuestionResponse> => {
  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/preScreen/question/answer`,
    headers: {
      "Content-Type": CONTENT_TYPE,
    },
    data: saveAnswerRequest,
  };

  try {
    return await axios.request(options);
  } catch (error) {
    console.error("Error while asking the question", error);
    throw error;
  }
};
