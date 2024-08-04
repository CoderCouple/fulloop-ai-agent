import { QuestionBank } from "../common/Preptor/QuestionBankTools";

interface QuestionSelectionProps {
  questionBank: QuestionBank;
}

const QuestionSelection: React.FC<QuestionSelectionProps> = ({ questionBank }) => {
  const onQuestionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedQuestionName = e.target.value;
    const selectedQuestion = questionBank.questions.find(question => question.name === selectedQuestionName);
    if (selectedQuestion) {
      questionBank.setSelectedQuestion(selectedQuestion);
    }
  };

  return (
    <div className="mt-3 mb-5">
      <label className="text-sm font-medium leading-6 text-gray-900 flex">
        Choose Question for Interview
      </label>
      <select
        name="question"
        className="mt-2 block w-full ring-0 outline-black-100 rounded-md border-2 py-1.5 pl-3 pr-10 text-gray-900"
        onChange={onQuestionChange}
      >
        {questionBank.questions.map((question) => (
          <option
            key={question.name}
          >
            {question.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default QuestionSelection;
