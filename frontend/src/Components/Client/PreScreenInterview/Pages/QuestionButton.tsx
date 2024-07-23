import React from "react";
import clsx from "clsx";
import IconSelector from "@src/Shared/IconSelector/IconSelector";
import QuestionTags from "./QuestionTags";
import QuestionSource from "./QuestionSource";

type QuestionButtonProps = {
  question: string;
  questionTags?: string[];
  questionSource?: string;
  questionNumber?: string;
  current?: boolean;
  isQuestionAnswered?: boolean;
  onClick?: () => void;
};

const QuestionButton: React.FC<QuestionButtonProps> = ({
  question,
  questionTags,
  questionSource,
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
      <div className="flex mt-2 items-center gap-x-2 text-base w-full">
        <IconSelector
          checkCircle={isQuestionAnswered}
          arrowRightCircle={current}
        />
        <div className="flex items-center justify-between w-full">
          <div className="text-base">
            {/* <div className="text-sm text-gray-500 text-left">
            {question.length > 120
              ? `${question.substring(0, 50)}...`
              : question}
          </div> */}
            {questionNumber}
          </div>
          <div className="text-xs ">
            <QuestionSource questionSource={questionSource} />
          </div>
        </div>
      </div>
      <div className="text-sm ml-8 text-gray-500 text-left">
        {question.length > 50 ? `${question.substring(0, 50)}...` : question}
      </div>
      <div className="flex ml-6 mt-4">
        {questionTags && (
          <div className="text-xs">
            <QuestionTags questionTags={questionTags} />
          </div>
        )}
      </div>
    </button>
  );
};

export default QuestionButton;
