import React from "react";

interface AnswerCardProps {
  answer?: string;
  onAnswerChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  disableAnswerBox?: boolean;
}

const AnswerCard: React.FC<AnswerCardProps> = ({
  answer,
  onAnswerChange,
  disableAnswerBox,
}) => {
  return (
    <textarea
      rows={4}
      className="block w-full rounded-md px-2 border-0 my-4 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:outline-none placeholder:text-gray-400 focus:ring-1 focus:ring-stone-400"
      defaultValue={""}
      placeholder="Answer"
      value={answer}
      onChange={onAnswerChange}
      disabled={disableAnswerBox}
    />
  );
};

export default AnswerCard;
