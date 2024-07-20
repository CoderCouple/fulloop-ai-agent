import React, { useEffect, useState } from "react";
import Microphone from "@src/Shared/Microphone/Microphone";
import Button from "@src/Shared/Button/Button";
import {
  PaperAirplaneIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/20/solid";
import AnswerCard from "../AnswerCard/AnswerCard";
import QuestionCard from "../QuestionCard/QuestionCard";

interface QuestionAnswerCardProps {
  disable?: boolean;
  disableMicrophone?: boolean;
  question: string;
  addMicrophone?: boolean;
  addAnswerBlock?: boolean;
  addSendButton?: boolean;
  addAskQuestionButton?: boolean;
  isMicrophoneActive?: boolean;
  onMicClick?: () => void;
  onAskButtonClick?: () => void;
  initialAnswer?: string;
  setAnswer?: (initialAnswer: string) => void;
  onSendButtonClick?: () => void;
  sessionId?: string;
  logEventDetails?: string;
  isExpanded?: boolean;
}

const QuestionAnswerCard: React.FC<QuestionAnswerCardProps> = ({
  question,
  addMicrophone = true,
  addAnswerBlock = true,
  addSendButton = true,
  addAskQuestionButton,
  disable,
  disableMicrophone,
  isMicrophoneActive,
  onMicClick,
  onAskButtonClick,
  sessionId,
  logEventDetails,
  initialAnswer = "",
  setAnswer,
  onSendButtonClick,
  isExpanded,
}) => {
  const [isOpen, setIsOpen] = useState(isExpanded);
  const [isSendButtonDisabled, setIsSendButtonDisabled] = useState(true);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    setIsOpen(isExpanded || false);
  }, [isExpanded]);

  useEffect(() => {
    setIsSendButtonDisabled(!initialAnswer.trim());
  }, [initialAnswer]);

  const handleAnswerChange = (value: string) => {
    setAnswer && setAnswer(value);
    setIsSendButtonDisabled(!value.trim());
  };

  return (
    <div className="overflow-hidden p-2 rounded-lg bg-white-50 shadow">
      {(!addAskQuestionButton || disable) && (
        <div
          className="flex justify-between items-center cursor-pointer"
          onClick={toggleDropdown}
        >
          <QuestionCard question={question} />
          <div>
            {isOpen ? (
              <ChevronUpIcon className="h-5 w-5 text-gray-500 m-2" />
            ) : (
              <ChevronDownIcon className="h-5 w-5 text-gray-500 m-2" />
            )}
          </div>
        </div>
      )}
      {addAskQuestionButton && !disable && (
        <div className="flex justify-between items-center">
          <QuestionCard question={question} />
          <div>
            {isOpen ? (
              <ChevronUpIcon className="h-5 w-5 text-gray-500 m-2" />
            ) : (
              <div>
                {addAskQuestionButton && (
                  <div className="cursor-pointer m-3">
                    <Button
                      title="Ask"
                      className="ms-2"
                      disabled={disable}
                      onClick={() => {
                        onAskButtonClick && onAskButtonClick();
                        toggleDropdown();
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {isOpen && (
        <div className="px-4">
          <div className="flex items-center">
            {addMicrophone && (
              <Microphone
                isDisabled={disableMicrophone}
                isActive={isMicrophoneActive}
                onClick={onMicClick}
                sessionId={sessionId}
                logEventDetails={logEventDetails}
              />
            )}
            {addAnswerBlock && (
              <AnswerCard
                initialAnswer={initialAnswer}
                setAnswer={handleAnswerChange}
                disableAnswerBox={disable}
              />
            )}
            {addSendButton && (
              <div>
                <Button
                  StartIcon={PaperAirplaneIcon}
                  className="rounded-full ms-2 pe-0"
                  onClick={onSendButtonClick}
                  disabled={isSendButtonDisabled || disable}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionAnswerCard;
