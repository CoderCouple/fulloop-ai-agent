import React from "react";
import HoverModal from "../Modal/FeedbackModal";
import { MAX_TOTAL_SCORE } from "../const";

type ScoreListCardProps = {
  scores: { [key: string]: { score: number; feedback: string } };
};

const getColorClass = (
  value: number
): { textColor: string; bgColor: string } => {
  if (value && value <= 4) {
    return { textColor: "text-red-500", bgColor: "bg-red-100" };
  } else if (value >= 7) {
    return { textColor: "text-green-500", bgColor: "bg-green-100" };
  } else if (value > 4 && value < 7) {
    return { textColor: "text-yellow-500", bgColor: "bg-yellow-100" };
  } else {
    return { textColor: "text-gray-900", bgColor: "bg-gray-100" };
  }
};

const ScoreListCard: React.FC<ScoreListCardProps> = ({ scores }) => {
  return (
    <div className="space-x-4 flex">
      {Object.entries(scores).map(([key, value]) => {
        const { textColor, bgColor } = getColorClass(value.score);

        return (
          <>
            {value.score > 0 && (
              <div className="flex justify-center items-center">
                <HoverModal
                  feedback={
                    value.feedback ? value.feedback : "Evaluation not available"
                  }
                >
                  <div
                    key={key}
                    className={`flex flex-row justify-between items-center ${bgColor} p-2 rounded-lg shadow-md ${
                      value.score.toString().length < 3 ? "px-4" : "px-1.5"
                    }`}
                  >
                    <span className="font-medium text-sm text-gray-700">
                      {key} :
                    </span>
                    <span
                      className={`text-md font-bold ml-2 ${
                        value ? textColor : "text-gray-900"
                      }`}
                    >
                      {value.score}
                    </span>
                    {value && (
                      <span className="text-gray-400 text-[9px] ml-1 mt-1">
                        / {MAX_TOTAL_SCORE}
                      </span>
                    )}
                  </div>
                </HoverModal>
              </div>
            )}
          </>
        );
      })}
    </div>
  );
};

export default ScoreListCard;
