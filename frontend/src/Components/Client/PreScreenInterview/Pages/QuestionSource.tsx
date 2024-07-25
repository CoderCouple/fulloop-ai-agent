import { getQuestionSource } from "../utils";

type QuestionSourceProps = {
  questionSource?: string;
};

const QuestionSource: React.FC<QuestionSourceProps> = ({ questionSource }) => {
  return (
    <>
      {questionSource && (
        <span className="inline-flex ml-1 rounded-md items-center gap-x-1.5 px-1.5 py-0.5 text-xs font-medium bg-gray-50 text-main-color-700">
          {getQuestionSource(questionSource)}
        </span>
      )}
    </>
  );
};

export default QuestionSource;
