import ProsConsCard from "./ProsConsCard";
import RatingPill from "./RatingPill";

const tempProsConsCards = [
  {
    isPositive: true,
    bulletPoints: [
      "You were able to correctly define the function with the",
      "Appropriate parameters, which is a good first step towards solving the problem.",
      "You maintained a professional demeanor throughout the interview, starting with a polite greeting.",
    ],
  },
  {
    bulletPoints: [
      "You did not implement the function or provide a solution to the problem",
      "You did not communicate your thought process or approach to the problem.",
      "You did not respond to the interviewer's prompts or questions, which made it difficult to assess your problem-solving skills",
    ],
  },
];

const tempSuggestions = [
  "Take some time before the interview to understand the problem and plan your approach. This will help you write code more efficiently and effectively.",
  "Try to implement the function as quickly as possible, even if it's not the most efficient solution. You can always optimize it later",
  "Communicate your thought process and approach to the problem. This will help the interviewer understand your problem-solving skills and provide valuable feedback.",
  "Practice coding problems under time constraints to improve your speed and efficiency. This will also help you become more comfortable with the interview format.",
];

const tempRatingPills = [
  {
    title: "Optimisation",
    rating: 3,
    outOf: 5,
  },
  {
    title: "Problem Solving",
    rating: 3,
    outOf: 5,
  },
  {
    title: "Coding",
    rating: 3,
    outOf: 5,
  },
  {
    title: "Debugging",
    rating: 3,
    outOf: 5,
  },
  {
    title: "Communication",
    rating: 3,
    outOf: 5,
  },
  {
    title: "Coding",
    rating: 3,
    outOf: 5,
  },
  {
    title: "Debugging",
    rating: 3,
    outOf: 5,
  },
  {
    title: "Communication",
    rating: 3,
    outOf: 5,
  },
];

const FeedbackTab = () => {
  return (
    <>
      <div className="font-bold text-3xl border border-solid border-t-0 border-l-0 border-r-0 pb-3 mb-4 flex flex-col w-full">
        Overall Performance
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {tempRatingPills.map((tempRatingpill) => (
          <>
            <RatingPill {...tempRatingpill} />
          </>
        ))}
      </div>

      <div>
        <div className="font-semibold text-2xl mt-2 mb-2">Overall Feedback</div>
        <div>
          Your performance in the interview was unfortunately not up to the
          mark. You were unable to provide a solution to the problem and did not
          demonstrate a clear understanding of the problem. Your code was
          incomplete, with only a function definition and no implementation. You
          could have improved your solution by implementing a binary search
          algorithm as suggested in the problem statement. This would have
          allowed you to solve the problem in O(log n) time complexity.
        </div>
        <div className="flex gap-4 mt-6">
          {tempProsConsCards.map((tempProsConsCard, index) => (
            <ProsConsCard {...tempProsConsCard} key={index} />
          ))}
        </div>
      </div>
      <div>
        <div className="font-semibold text-2xl mt-8 mb-2">Suggestions</div>
        <ul className="list-disc">
          {tempSuggestions.map((tempSuggestion) => (
            <li className="ml-3 mb-1">{tempSuggestion}</li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default FeedbackTab;
