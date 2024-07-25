import React, { useState } from "react";
import { useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import Button from "@src/Shared/Button/Button";
import { RadioGroup } from "@headlessui/react";
import { CheckCircleIcon } from "@heroicons/react/20/solid";

interface FollowUpQuestionCardProps {
  interviewCode: string;
  parentQuestionId: string;
  askQuestion: (
    interviewCode: string,
    questionId: string,
    question: string,
    parentQuestionId: string
  ) => void;
}

interface FollowUpQuestion {
  questionId: string;
  question: string;
  answer?: string;
  isAnswered?: boolean;
}

const FollowUpQuestionCard: React.FC<FollowUpQuestionCardProps> = ({
  interviewCode,
  parentQuestionId,
  askQuestion,
}) => {
  const currentFollowupQuestions = useSelector(
    (state: B2BRootState) =>
      state.preScreenInterviewDetail.currentFollowupQuestions
  );

  const [selectedQuestion, setSelectedQuestion] =
    useState<FollowUpQuestion | null>(null);

  const handleAskButtonClick = () => {
    if (selectedQuestion) {
      askQuestion(
        interviewCode,
        selectedQuestion.questionId,
        selectedQuestion.question,
        parentQuestionId
      );
    }
  };

  return (
    <div className="overflow-hidden p-2 rounded-lg bg-white-50 shadow mb-2">
      <div>
        <div className=" mb-2 text-center font-semibold text-lg">
          <div className=" border-b-2 border-gray-100">
            <p className=" text-main-color-700 m-2">
              Suggested Follow-up Questions
            </p>
          </div>
        </div>
        <div>
          <RadioGroup value={selectedQuestion} onChange={setSelectedQuestion}>
            {Object.values(currentFollowupQuestions.followupQuestions).map(
              (followUpQuestion) => (
                <RadioGroup.Option
                  key={followUpQuestion.questionId}
                  value={followUpQuestion}
                  className={({ active, checked }) =>
                    `${
                      active
                        ? "border border-main-color-700 ring-white ring-opacity-60"
                        : ""
                    }
                 ${checked ? "bg-main-color-50 text-white" : "bg-white"}
                  relative flex cursor-pointer rounded-lg px-5 py-4 shadow-md focus:outline-none mb-4`
                  }
                >
                  {({ checked }) => (
                    <>
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center">
                          <div className="text-base">
                            <label
                              htmlFor={`question-${followUpQuestion.questionId}`}
                              className="font-medium text-gray-900"
                            >
                              {followUpQuestion.question}
                            </label>
                          </div>
                        </div>
                        {checked && (
                          <div className="shrink-0 text-white">
                            <CheckCircleIcon className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </RadioGroup.Option>
              )
            )}
          </RadioGroup>
          <div className="flex">
            <div className="ml-auto">
              <Button
                title="Ask"
                className="mt-2 ms-2"
                onClick={handleAskButtonClick}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FollowUpQuestionCard;
