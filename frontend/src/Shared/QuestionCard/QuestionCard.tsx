import React from "react";

interface QuestionCardProps {
  question: string;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question }) => {
  return <div className="p-4 rounded-lg bg-white-50">{question}</div>;
};

export default QuestionCard;
