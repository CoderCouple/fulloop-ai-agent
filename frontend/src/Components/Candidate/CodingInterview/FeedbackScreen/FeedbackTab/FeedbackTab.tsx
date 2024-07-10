import { IRootState } from "@src/store/store";
import ProsConsCard from "./ProsConsCard";
import RatingPill from "./RatingPill";
import { useSelector } from "react-redux";

const FeedbackTab = () => {
  const feedbackTabData = useSelector(
    (state: IRootState) => state.feedback.feedback
  );

  const prosConsCard = [
    {
      isPositive: true,
      bulletPoints: feedbackTabData.performance.positive,
    },
    {
      bulletPoints: feedbackTabData.performance.negative,
    },
  ];

  const suggestions = feedbackTabData.performance.suggestion || [];
  const summary = feedbackTabData.performance.summary || [];
  const summaryString = summary.join(" ");
  const ratings = Object.entries(feedbackTabData.rating || ["Performance", 3]);

  return (
    <>
      <div className="font-bold text-3xl border border-solid border-t-0 border-l-0 border-r-0 pb-3 mb-4 flex flex-col w-full">
        Overall Performance
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {ratings.map((rating) => (
          <>
            <RatingPill rating={rating} />
          </>
        ))}
      </div>

      <div>
        <div className="font-semibold text-2xl mt-2 mb-2">Overall Feedback</div>
        <div>{summaryString}</div>
        <div className="flex gap-4 mt-6">
          {prosConsCard.map((prosConsCard, index) => (
            <ProsConsCard {...prosConsCard} key={index} />
          ))}
        </div>
      </div>
      <div>
        <div className="font-semibold text-2xl mt-8 mb-2">Suggestions</div>
        <ul className="list-disc list-inside">
          {suggestions.map((suggestion) => (
            <li className="mb-1">{suggestion}</li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default FeedbackTab;
