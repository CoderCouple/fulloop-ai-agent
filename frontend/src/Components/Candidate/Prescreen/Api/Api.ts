import { BACKEND_URL } from "@src/Shared/const";
import { CONTENT_TYPE } from "../Const";
import axios from "axios";

export interface AnswerPostRequest {
  candidateId: string;
  parentQuestionId: string;
  questionId: string;
  question: string;
  answer: string;
  jobId: string;
}

export interface postAnswerResponse {
  data: {
    result: { questionId: string; question: string };
    statusCode: number;
  };
}

export const postAnswer = async (
  answerPostRequest: AnswerPostRequest
): Promise<postAnswerResponse> => {
  const options = {
    method: "POST",
    url: `${BACKEND_URL}/question/answer`,
    headers: {
      "Content-Type": CONTENT_TYPE,
    },
    data: answerPostRequest,
  };

  try {
    return await axios.request(options);
    console.log("Answer submitted successfully.");
  } catch (error) {
    console.error("Error submitting answer:", error);
    throw error;
  }
};

type getQuestionResponse = {
  data: {
    result: {
      questions: {
        questionId: string;
        question: string;
      }[];
    };
    statusCode: number;
  };
};

export const getQuestionsApi = async (
  candidateId: string,
  jobId: string
): Promise<getQuestionResponse> => {
  try {
    // const response = await axios.get(
    //   `${API_BASE_URL}/v1/question/preScreenQuestions`,
    //   { params: { candidateId, jobId } }
    // );
    // COMMENT FOLLOWING BEFORE COMMIT
    const response = await axios.get(
      `${BACKEND_URL}/question/preScreenQuestions`,
      { params: { candidateId, jobId } }
    );
    return response;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
