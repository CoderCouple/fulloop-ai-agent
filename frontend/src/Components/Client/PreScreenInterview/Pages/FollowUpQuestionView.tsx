import React from "react";
import { useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import QuestionAnswerCard from "@src/Shared/QuestionAnswerCard/QuestionAnswerCard";

interface FollowUpQuestionViewProps {
  interviewCode: string;
  parentQuestionId: string;
  handleAnswerChange: (newAnswer: string) => void;
  askQuestion: (
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId: string
  ) => void;
  saveAnswer: (
    answer: string,
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId: string
  ) => void;
}

const FollowUpQuestionView: React.FC<FollowUpQuestionViewProps> = ({
  interviewCode,
  parentQuestionId,
  handleAnswerChange,
  askQuestion,
  saveAnswer,
}) => {
  const currentFollowupQuestions = useSelector(
    (state: B2BRootState) =>
      state.preScreenInterviewDetail.currentFollowupQuestions
  );

  return (
    <>
      {Object.values(currentFollowupQuestions.followupQuestions).map(
        (followUpQuestion) => (
          <div className="mt-4">
            <QuestionAnswerCard
              addSendButton={false}
              addAnswerBlock={false}
              addMicrophone={false}
              addAskQuestionButton={true}
              isExpanded={false}
              key={followUpQuestion.questionId}
              question={followUpQuestion.question}
              initialAnswer={followUpQuestion.answer || ""}
              setAnswer={handleAnswerChange}
              onAskButtonClick={() =>
                askQuestion(
                  interviewCode,
                  followUpQuestion.questionId,
                  followUpQuestion.question,
                  parentQuestionId
                )
              }
              onSendButtonClick={() =>
                saveAnswer(
                  followUpQuestion.answer || "",
                  interviewCode,
                  followUpQuestion.questionId,
                  followUpQuestion.question,
                  parentQuestionId
                )
              }
            />
          </div>
        )
      )}
    </>
  );
};

export default FollowUpQuestionView;
