import QuestionView from "./QuestionView";
import AnswerView from "./AnswerView";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { getQuestionsApi } from "../Api/Api";
import { useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import { useEffect, useState } from "react";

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

  useEffect(() => {
    const fetchQuestions = async () => {
      const response: getQuestionResponse = await getQuestionsApi(
        selectedCandidateId,
        selectedJobId
      );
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

  return (
    <>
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
              questionId={currentQuestion.questionId}
              question={currentQuestion.question}
              questionNumber={currentQuestion.questionNumber}
            ></AnswerView>
          )}
        </div>
      </div>
    </>
  );
};

export default InterviewerMainScreen;
