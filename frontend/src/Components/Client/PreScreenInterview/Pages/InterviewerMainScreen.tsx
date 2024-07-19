import QuestionView from "./QuestionView";
import AnswerView from "./AnswerView";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import {
  getInterviewDetailsApi,
  saveAnswerGetFollowUpQuestionApi,
  saveAnswerRequest,
} from "../Api/Api";
import { useSelector, useDispatch } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import { useEffect, useState } from "react";
import Spinner from "@src/Shared/Spinner/Spinner";
import { askQuestionApi, askQuestionRequest } from "../Api/Api";
import { SUCCESS_CODE } from "../Const";
import {
  setCurrentParentQuestionId,
  setInterviewDetails,
  updateInterviewAnswer,
} from "../Redux/preScreenInterviewDetailSlice";

const InterviewerMainScreen = () => {
  const dispatch = useDispatch();
  const interviewCode = useSelector(
    (state: B2BRootState) => state.preScreenInterviewDetail.interviewCode
  );

  const [answer, setAnswer] = useState<string>("");
  const handleAnswerChange = (newanswer: string) => {
    setAnswer(newanswer);
  };

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInterviewDetails = async () => {
      setLoading(true);
      try {
        const response = await getInterviewDetailsApi(interviewCode);
        setLoading(false);

        if (response && response.data) {
          const { interviewDetails } = response.data;
          const updatedInterviewDetails = {
            interviewCode: interviewCode,
            status: interviewDetails.status,
            currentParentQuestionId: interviewDetails.currentParentQuestionId,
            interview: interviewDetails.interview.map((interview) => ({
              parentQuestion: {
                questionId: interview.questionId,
                question: interview.question,
                answer: interview.answer,
              },
              followupQuestions: interview.followUpQuestions.map((q) => ({
                questionId: q.questionId,
                question: q.question,
                answer: q.answer,
              })),
            })),
            unansweredQuestions: interviewDetails.unansweredQuestions.map(
              (q) => ({
                questionId: q.questionId,
                question: q.question,
                questionSource: q.questionSource,
                questionTags: q.questionTags,
              })
            ),
          };
          dispatch(setInterviewDetails(updatedInterviewDetails));
        }
      } catch (error) {
        setLoading(false);
        console.error("Error fetching interview details:", error);
      }
    };

    fetchInterviewDetails();
  }, [interviewCode, dispatch]);

  const currentInterviewDetails = useSelector(
    (state: B2BRootState) => state.preScreenInterviewDetail
  );

  const handleQuestionClick = (questionId: string) => {
    dispatch(setCurrentParentQuestionId(questionId));
  };

  const currentQuestion =
    currentInterviewDetails.interview
      .flatMap((interview) => [
        interview.parentQuestion,
        ...interview.followupQuestions,
      ])
      .find(
        (question) =>
          question.questionId ===
          currentInterviewDetails.currentParentQuestionId
      ) ||
    currentInterviewDetails.unansweredQuestions.find(
      (question) =>
        question.questionId === currentInterviewDetails.currentParentQuestionId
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
    answer: string,
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId?: string
  ) => {
    const saveAnswerRequest: saveAnswerRequest = {
      answer: answer,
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
        dispatch(updateInterviewAnswer({ questionId, answer }));
      }
    } catch (error) {
      console.log(error);
    }
    setAnswer("");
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
            {currentInterviewDetails.interview.map((interview, index) => (
              <QuestionView
                key={interview.parentQuestion.questionId}
                question={interview.parentQuestion.question}
                questionNumber={`Question ${index + 1}`}
                questionId={interview.parentQuestion.questionId}
                current={
                  interview.parentQuestion.questionId ===
                  currentInterviewDetails.currentParentQuestionId
                }
                icon={CheckCircleIcon}
                onClick={() =>
                  handleQuestionClick(interview.parentQuestion.questionId)
                }
              />
            ))}
            {currentInterviewDetails.unansweredQuestions.map(
              (question, index) => (
                <QuestionView
                  key={question.questionId}
                  question={question.question}
                  questionNumber={`Question ${
                    currentInterviewDetails.interview.length + index + 1
                  }`}
                  questionId={question.questionId}
                  current={
                    question.questionId ===
                    currentInterviewDetails.currentParentQuestionId
                  }
                  icon={CheckCircleIcon}
                  onClick={() => handleQuestionClick(question.questionId)}
                />
              )
            )}
          </div>
          <div className="flex-1 m-4 overflow-y-auto">
            {currentQuestion && (
              <AnswerView
                key={currentQuestion.questionId}
                question={currentQuestion.question}
                initialAnswer={currentQuestion.answer || ""}
                setAnswer={handleAnswerChange}
                onAskButtonClick={() =>
                  askQuestion(
                    interviewCode,
                    currentQuestion.questionId,
                    currentQuestion.question
                  )
                }
                onSendButtonClick={() =>
                  saveAnswer(
                    answer,
                    interviewCode,
                    currentQuestion.questionId,
                    currentQuestion.question,
                    ""
                  )
                }
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default InterviewerMainScreen;
