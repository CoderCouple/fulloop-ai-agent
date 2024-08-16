import React from "react";
import HoverModal from "../Modal/FeedbackModal";
import { MAX_TOTAL_SCORE } from "../const";
import clsx from "clsx";
import { getScoresColorClass } from "../Utils";

type ScoreListCardProps = {
  scores: { [key: string]: { score: number; feedback: string } };
};

const ScoreListCard: React.FC<ScoreListCardProps> = ({ scores }) => {
  const hasValidScores = Object.values(scores).some(
    (value) => value.score && value.score > 0
  );

  if (!hasValidScores) {
    return (
      <div className="space-x-4 flex">
        <div className="text-gray-600 italic">
          <p>Evaluation not available</p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-x-4 flex">
      {Object.entries(scores).map(([key, value]) => {
        const { textColor } = getScoresColorClass(value.score);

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
                    className={clsx(
                      "flex flex-row justify-between items-center",
                      "p-2 rounded-lg bg-primary-100",
                      {
                        "px-4": value.score.toString().length < 3,
                        "px-1.5": value.score.toString().length >= 3,
                      }
                    )}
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
