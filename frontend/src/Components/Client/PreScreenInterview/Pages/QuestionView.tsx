import { CheckCircleIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

export type QuestionViewProps = {
  question: string;
  questionNumber: string;
  questionId: string;
  icon: typeof CheckCircleIcon;
  current: boolean;
  onClick: () => void;
};

export type QuestionListProps = {
  questions: QuestionViewProps[];
};

const QuestionView: React.FC<QuestionViewProps> = ({
  question,
  questionNumber,
  icon: Icon,
  current,
  onClick,
}) => {
  return (
    <div className="flex flex-col gap-y-5 overflow-y-auto border-r hover:bg-gray-50 border-gray-200 bg-white px-6 border">
      <nav className="flex flex-col">
        <ul role="list" className="flex flex-col gap-y-7">
          <li>
            <ul role="list" className="-mx-2 space-y-1">
              <li key={questionNumber}>
                <button
                  className={clsx(
                    current
                      ? "bg-gray-50 text-indigo-600"
                      : "text-gray-700 hover:bg-gray-50 hover:text-indigo-600",
                    "group flex py-4 flex-col rounded-md text-sm font-semibold leading-6 text-left"
                  )}
                  onClick={onClick}
                >
                  <div className="flex items-center gap-x-2 text-base">
                    <Icon
                      aria-hidden="true"
                      className={clsx(
                        current
                          ? "text-indigo-600"
                          : "text-gray-400 group-hover:text-indigo-600",
                        "h-6 w-6 shrink-0"
                      )}
                    />
                    {questionNumber}
                  </div>
                  <div className="text-sm ml-8 text-gray-500 text-left">
                    {question.length > 50
                      ? `${question.substring(0, 50)}...`
                      : question}
                  </div>
                </button>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default QuestionView;
