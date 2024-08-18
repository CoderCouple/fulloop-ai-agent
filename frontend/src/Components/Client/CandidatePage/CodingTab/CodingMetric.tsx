import clsx from "clsx";
import HoverModal from "../../Common/Modal/FeedbackModal";
import { EVALUATION_NOT_AVAILABLE } from "@src/Components/Client/Common/const";

interface CodingMetricProps {
  title: string;
  idealScore: number;
  score: number | null;
  feedback: string;
}

const CodingMetric = ({
  title,
  idealScore,
  score,
  feedback,
}: CodingMetricProps) => {
  const currentScore = score ?? 0;
  const isScoreMoreThanIdeal = currentScore > idealScore;
  const isScoreLessThanIdeal = currentScore < idealScore;
  const absoluteScoreDiff = Math.abs(currentScore - idealScore);
  const percentVsIdeal = Math.floor((absoluteScoreDiff / idealScore) * 100);

  return (
    <HoverModal feedback={feedback ? feedback : EVALUATION_NOT_AVAILABLE}>
      <div className="overflow-hidden rounded-lg bg-white border">
        <div className="px-4 py-4">
          <div className="flex justify-between">
            <div className="text-base font-medium">{title}</div>
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 gap-1">
              <div className="text-sm font-medium">{idealScore}</div>
              <div className="text-xs">ideal score</div>
            </span>
          </div>
          <div className="mt-1 flex justify-between items-end">
            <div className="flex items-end gap-0.5">
              <div
                className={clsx("text-4xl font-semibold", {
                  "text-red-500": isScoreLessThanIdeal,
                  "text-green-500": isScoreMoreThanIdeal,
                })}
              >
                {score}
              </div>
              <div className="font-medium pb-1"> / 10</div>
            </div>
            <div className="text-sm font-medium flex gap-1">
              <div
                className={clsx({
                  "text-red-600": isScoreLessThanIdeal,
                  "text-green-600": isScoreMoreThanIdeal,
                })}
              >
                {percentVsIdeal}%
              </div>
              <div className="text-gray-600">vs ideal score</div>
            </div>
          </div>
        </div>
      </div>
    </HoverModal>
  );
};

export default CodingMetric;
