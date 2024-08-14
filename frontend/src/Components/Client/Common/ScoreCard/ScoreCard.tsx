import React from "react";

interface ScoreCardProps {
  text: string;
  score: number;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ text, score }) => {
  let bgColor = "";
  let textColor = "";

  if (score < 4) {
    bgColor = "bg-red-100";
    textColor = "text-red-500";
  } else if (score >= 4 && score < 7) {
    bgColor = "bg-black-100";
    textColor = "text-black-800";
  } else if (score >= 7) {
    bgColor = "bg-green-100";
    textColor = "text-green-500";
  }

  return (
    <div className="flex items-center gap-1">
      <span className="text-gray-500 text-xl">{text}</span>
      <div className={`flex items-center px-2 rounded-lg ${bgColor}`}>
        <span className={`text-xl font-bold ${textColor}`}>{score}</span>
        <span className="text-gray-400 text-[9px] mt-1 ">/10</span>
      </div>
    </div>
  );
};

export default ScoreCard;
