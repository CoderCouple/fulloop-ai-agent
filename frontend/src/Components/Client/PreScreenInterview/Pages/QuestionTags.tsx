type QuestionTagsProps = {
  questionTags?: string[];
};

const QuestionTags: React.FC<QuestionTagsProps> = ({ questionTags }) => {
  return (
    <>
      {questionTags &&
        questionTags.map((tag) => (
          <span className="inline-flex ml-1 items-center gap-x-1.5 rounded-md bg-main-color-50 px-1.5 py-0.5 text-xs font-medium text-main-color-700">
            {tag}
          </span>
        ))}
    </>
  );
};

export default QuestionTags;
