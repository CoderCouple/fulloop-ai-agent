import React from "react";
import { useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";

interface QuestionAnswerCardProps {
  questionId: string;
  questionNumber: number;
}

const QuestionAnswerCard: React.FC<QuestionAnswerCardProps> = ({
  questionId,
  questionNumber,
}) => {
  const question = useSelector((state: B2BRootState) =>
    state.preScreenDetail.preScreenDetails?.interview.find(
      (q) => q.questionId === questionId
    )
  );

  if (!question) return null;

  const getScoreColorClass = (score: number): string => {
    if (score === undefined) return "text-gray-400";
    if (score <= 3) return "text-red-600";
    if (score <= 7) return "text-black";
    return "text-green-600";
  };

  return (
    <div className="bg-white-50 rounded-lg p-4 mb-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h2 className="text-lg font-semibold">
            {`Question ${questionNumber}: `}
            <span className="font-normal text-gray-700">
              {question.question}
            </span>
          </h2>
          <div className="mt-6 p-2 border rounded w-full">
            <span className="font-bold">Answer:</span> {question.answer}
          </div>
        </div>
        <div className="flex items-center mr-6 ml-10 space-x-6">
          <div className="text-center">
            <div
              className={`text-2xl font-bold ${getScoreColorClass(
                question.score
              )}`}
            >
              {question.score ?? "-"}
              <span className="text-sm text-black-950">/10</span>
            </div>
            <div className="text-sm text-gray-600">Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">
              {question.significanceFactor}
            </div>
            <div className="text-sm text-gray-600">Weight</div>
          </div>
        </div>
      </div>
      <div className="ml-0">
        {question.followUpQuestions.map((followUp, index) => (
          <div key={followUp.questionId} className="mt-4">
            <h3 className="text-lg text-box-font-color-900 font-semibold">
              {`Follow-up ${index + 1}: `}
              <span className="font-normal text-gray-700">
                {followUp.question}
              </span>
            </h3>
            <div className="mt-2 p-2 border rounded">
              <span className="font-bold">Answer:</span> {followUp.answer}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionAnswerCard;
