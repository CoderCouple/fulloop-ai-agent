import React from "react";
import clsx from "clsx";
import IconSelector from "@src/Shared/IconSelector/IconSelector";

type QuestionButtonProps = {
  question: string;
  questionNumber?: string;
  current?: boolean;
  isQuestionAnswered?: boolean;
  onClick?: () => void;
};

const QuestionButton: React.FC<QuestionButtonProps> = ({
  question,
  questionNumber,
  current,
  isQuestionAnswered,
  onClick,
}) => {
  return (
    <button
      className={clsx(
        current
          ? "bg-white-50 text-indigo-600"
          : isQuestionAnswered
          ? "text-green-600"
          : "text-gray-700 hover:bg-gray-50 hover:text-indigo-600",
        "group flex py-4 flex-col rounded-md text-sm font-semibold leading-6 text-left"
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-x-2 text-base">
        <IconSelector
          checkCircle={isQuestionAnswered}
          arrowRightCircle={current}
        />
        {questionNumber}
      </div>
      <div className="text-sm ml-8 text-gray-500 text-left">
        {question.length > 50 ? `${question.substring(0, 50)}...` : question}
      </div>
    </button>
  );
};

export default QuestionButton;
