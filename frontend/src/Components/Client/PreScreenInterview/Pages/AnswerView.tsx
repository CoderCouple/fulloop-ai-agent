import QuestionAnswerCard from "@src/Shared/QuestionAnswerCard/QuestionAnswerCard";

interface AnswerViewProps {
  question: string;
  onAskButtonClick?: () => void;
  onSendButtonClick?: () => void;
}

const AnswerView = ({
  question,
  onAskButtonClick,
  onSendButtonClick,
}: AnswerViewProps) => {
  return (
    <>
      <div>
        <QuestionAnswerCard
          question={question}
          addAskQuestionButton={true}
          onAskButtonClick={onAskButtonClick}
          onSendButtonClick={onSendButtonClick}
        ></QuestionAnswerCard>
      </div>
    </>
  );
};

export default AnswerView;
