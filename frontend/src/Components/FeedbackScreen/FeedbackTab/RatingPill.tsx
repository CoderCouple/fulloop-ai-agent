import { StarIcon } from "@heroicons/react/20/solid";

interface RatingPillProps {
  rating: [string, number];
}

type KeyToTextType = {
  [key: string]: string;
};

const Key_To_Text: KeyToTextType = {
  ["problem_understanding"]: "Problem Understanding",
  ["problem_solving"]: "Problem Solving",
  ["coding"]: "Coding",
  ["optimization"]: "Optimization",
  ["debugging"]: "Debugging",
  ["time_management"]: "Time Management",
};

const RatingPill = ({ rating }: RatingPillProps) => {
  return (
    <div className="px-4  py-2 flex gap-2 border rounded-full">
      <div className="font-semibold">{Key_To_Text[rating[0]]}</div>
      <div className="flex gap-1 items-center ml-2 text-main-color-900 font-medium">
        <StarIcon className="h-5 w-5 text-yellow-400" />
        <div>{rating[1]}</div>/<div>5</div>
      </div>
    </div>
  );
};

export default RatingPill;
