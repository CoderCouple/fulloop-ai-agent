interface AnswerViewProps {
  question: string;
  questionId: string;
  questionNumber: string;
}

const AnswerView = ({
  question,
  questionId,
  questionNumber,
}: AnswerViewProps) => {
  return (
    <div
      key={questionId}
      className="overflow-hidden rounded-lg bg-white-50 shadow mt-4"
    >
      <div className="px-4 py-5">
        <div>
          <span className="mr-2">{questionNumber}:</span>
          <span>{question}</span>
        </div>
        <div className="flex items-center">
          <textarea
            rows={4}
            className="block w-full rounded-md px-2 border-0 my-4 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:outline-none placeholder:text-gray-400 focus:ring-1 focus:ring-stone-400"
            defaultValue={""}
            placeholder="Candidate's Answer"
          />
        </div>
      </div>
    </div>
  );
};

export default AnswerView;
