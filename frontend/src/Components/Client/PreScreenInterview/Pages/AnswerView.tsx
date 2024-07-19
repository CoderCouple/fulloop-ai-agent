import QuestionAnswerCard from "@src/Shared/QuestionAnswerCard/QuestionAnswerCard";

interface AnswerViewProps {
  question: string;
  onAskButtonClick?: () => void;
  onSendButtonClick?: () => void;
  setAnswer?: (initialAnswer: string) => void;
  initialAnswer: string;
}

const AnswerView = ({
  question,
  initialAnswer,
  onAskButtonClick,
  onSendButtonClick,
  setAnswer,
}: AnswerViewProps) => {
  return (
    <>
      <div>
        <QuestionAnswerCard
          question={question}
          addAskQuestionButton={true}
          initialAnswer={initialAnswer}
          onAskButtonClick={onAskButtonClick}
          onSendButtonClick={onSendButtonClick}
          setAnswer={setAnswer}
        ></QuestionAnswerCard>
      </div>
    </>
  );
};

export default AnswerView;
