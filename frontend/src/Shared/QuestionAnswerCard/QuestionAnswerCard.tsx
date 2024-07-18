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
  answer?: string;
  onAnswerChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSendButtonClick?: () => void;
  sessionId?: string;
  logEventDetails?: string;
  dropDownOpen?: boolean;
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
  answer,
  onAnswerChange,
  onSendButtonClick,
  dropDownOpen,
}) => {
  const [isOpen, setIsOpen] = useState(dropDownOpen);
  const [isSendButtonDisabled, setIsSendButtonDisabled] = useState(true);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    setIsOpen(dropDownOpen || false);
  }, [dropDownOpen]);

  const handleAnswerChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onAnswerChange && onAnswerChange(e);
    setIsSendButtonDisabled(!e.target.value.trim());
  };

  return (
    <div className="overflow-hidden rounded-lg bg-white-50 shadow">
      {!addAskQuestionButton && (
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
      {addAskQuestionButton && (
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
                answer={answer}
                onAnswerChange={handleAnswerChange}
                disableAnswerBox={disable}
              />
            )}
            {addSendButton && (
              <div>
                <Button
                  StartIcon={PaperAirplaneIcon}
                  className="rounded-full ms-2 pe-0"
                  onClick={onSendButtonClick}
                  disabled={!answer && (isSendButtonDisabled || disable)}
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
