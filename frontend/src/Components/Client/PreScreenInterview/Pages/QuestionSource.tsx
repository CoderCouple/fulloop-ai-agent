import { getQuestionSource } from "../utils";

type QuestionSourceProps = {
  questionSource?: string;
};

const QuestionSource: React.FC<QuestionSourceProps> = ({ questionSource }) => {
  return (
    <>
      {questionSource && (
        <span className="inline-flex ml-1 rounded-md items-center gap-x-1.5 px-1.5 py-0.5 text-xs font-medium bg-white-100 text-indigo-600">
          {getQuestionSource(questionSource)}
        </span>
      )}
    </>
  );
};

export default QuestionSource;
