import React from "react";
import QuestionButton from "./QuestionButton";

export type QuestionViewProps = {
  question: string;
  questionSource?: string;
  questionTags?: string[];
  questionNumber?: string;
  questionId?: string;
  current?: boolean;
  isQuestionAnswered?: boolean;
  onClick?: () => void;
};

const QuestionView: React.FC<QuestionViewProps> = ({
  question,
  questionSource,
  questionTags,
  questionNumber,
  current,
  isQuestionAnswered,
  onClick,
}) => {
  return (
    <div className="flex flex-col w-full gap-y-5 overflow-y-auto border-r hover:bg-gray-50 border-gray-200 bg-white-50 px-6 border">
      <nav className="flex flex-col">
        <ul role="list" className="flex flex-col gap-y-2">
          <li>
            <ul role="list" className="-mx-5">
              <li key={questionNumber}>
                <div className="ml-1 mr-1">
                  {question && (
                    <QuestionButton
                      question={question}
                      questionTags={questionTags}
                      questionNumber={questionNumber}
                      questionSource={questionSource}
                      current={current}
                      isQuestionAnswered={isQuestionAnswered}
                      onClick={onClick}
                    />
                  )}
                </div>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default QuestionView;