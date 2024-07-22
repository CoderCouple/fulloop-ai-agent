import React, { useState, useEffect } from "react";

interface AnswerCardProps {
  initialAnswer?: string;
  setAnswer?: (initialAnswer: string) => void;
  disableAnswerBox?: boolean;
}

const AnswerCard: React.FC<AnswerCardProps> = ({
  initialAnswer = "",
  setAnswer,
  disableAnswerBox = false,
}) => {
  const [answer, setAnswerChange] = useState(initialAnswer);

  useEffect(() => {
    setAnswerChange(initialAnswer);
  }, [initialAnswer]);

  const handleAnswerChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const value = event.target.value;
    setAnswerChange(value);
    if (setAnswer) {
      setAnswer(value);
    }
  };

  return (
    <textarea
      rows={4}
      className="block w-full rounded-md px-2 border-0 my-4 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:outline-none placeholder:text-gray-400 focus:ring-1 focus:ring-stone-400"
      placeholder="Answer"
      value={answer}
      onChange={handleAnswerChange}
      disabled={disableAnswerBox}
    />
  );
};

export default AnswerCard;
