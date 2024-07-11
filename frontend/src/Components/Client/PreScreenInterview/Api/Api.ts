import axios from "axios";
import { BACKEND_API_BASE_URL } from "../../api/API";

type getQuestionResponse = {
  data: {
    result: {
      questions: {
        questionId: string;
        question: string;
        type: string;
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
    const response = await axios.get(
      `${BACKEND_API_BASE_URL}/question/preScreenQuestions`,
      { params: { candidateId, jobId } }
    );
    return response;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};
