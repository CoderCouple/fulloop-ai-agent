import QuestionView from "./QuestionView";
import AnswerView from "./AnswerView";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import {
  getQuestionsApi,
  saveAnswerGetFollowUpQuestionApi,
  saveAnswerRequest,
} from "../Api/Api";
import { useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import { useEffect, useState } from "react";
import Spinner from "@src/Shared/Spinner/Spinner";
import { askQuestionApi, askQuestionRequest } from "../Api/Api";
import { SUCCESS_CODE } from "../Const";

interface Question {
  questionNumber: string;
  question: string;
  questionId: string;
  icon: typeof CheckCircleIcon;
  current: boolean;
}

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

const InterviewerMainScreen = () => {
  const [questionList, setQuestionList] = useState<Question[]>([]);
  const [currentQuestionId, setCurrentQuestionId] = useState<string | null>(
    null
  );

  const selectedCandidateId = useSelector(
    (state: B2BRootState) => state.candidateSummary.selectedCandidateId
  );

  const selectedJobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      const response: getQuestionResponse = await getQuestionsApi(
        selectedCandidateId,
        selectedJobId
      );
      setLoading(false);
      const formattedQuestions = response.data.result.questions.map(
        (item, index) => ({
          questionNumber: `Question ${index + 1}`,
          question: item.question,
          questionId: item.questionId,
          icon: CheckCircleIcon,
          current: false,
        })
      );
      setQuestionList(formattedQuestions);
      if (formattedQuestions.length > 0) {
        setCurrentQuestionId(formattedQuestions[0].questionId);
      }
    };

    fetchQuestions();
  }, [selectedCandidateId, selectedJobId]);

  const handleQuestionClick = (questionId: string) => {
    setCurrentQuestionId(questionId);
    setQuestionList((prevList) =>
      prevList.map((q) => ({
        ...q,
        current: q.questionId === questionId,
      }))
    );
  };

  const currentQuestion = questionList.find(
    (q) => q.questionId === currentQuestionId
  );

  const interviewCode = useSelector(
    (state: B2BRootState) => state.preScreenInterviewDetail.interviewCode
  );

  const askQuestion = async (
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId?: string
  ) => {
    const askQuestionRequest: askQuestionRequest = {
      interviewCode: interviewCode,
      questionId: questionId,
      question: question,
      parentQuestionId: parentQuestionId,
    };
    try {
      const response = await askQuestionApi(askQuestionRequest);
      if (response && response.data.statusCode == SUCCESS_CODE) {
      }
    } catch (error) {
      console.log(error);
    }
  };

  const saveAnswer = async (
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId?: string
  ) => {
    const saveAnswerRequest: saveAnswerRequest = {
      interviewCode: interviewCode,
      questionId: questionId,
      question: question,
      parentQuestionId: parentQuestionId,
    };
    try {
      const response = await saveAnswerGetFollowUpQuestionApi(
        saveAnswerRequest
      );
      if (response && response.data.statusCode == SUCCESS_CODE) {
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      {loading ? (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
          <Spinner height={28} width={28} />
        </div>
      ) : (
        <div className="flex h-screen">
          <div className="flex-2 w-72 bg-white-50 overflow-y-auto">
            {questionList.map((item) => (
              <QuestionView
                key={item.questionId}
                question={item.question}
                questionNumber={item.questionNumber}
                questionId={item.questionId}
                current={item.current}
                icon={item.icon}
                onClick={() => handleQuestionClick(item.questionId)}
              ></QuestionView>
            ))}
          </div>
          <div className="flex-1 m-4 overflow-y-auto">
            {currentQuestion && (
              <AnswerView
                key={currentQuestion.questionId}
                question={currentQuestion.question}
                onAskButtonClick={() =>
                  askQuestion(
                    interviewCode,
                    currentQuestion.questionId,
                    currentQuestion.question
                  )
                }
                onSendButtonClick={() =>
                  saveAnswer(
                    interviewCode,
                    currentQuestion.questionId,
                    currentQuestion.question,
                    ""
                  )
                }
              ></AnswerView>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default InterviewerMainScreen;
