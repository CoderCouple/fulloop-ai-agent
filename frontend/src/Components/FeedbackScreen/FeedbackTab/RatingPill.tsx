import { StarIcon } from "@heroicons/react/20/solid";

interface RatingPillProps {
  title: string;
  rating: number | string;
  outOf: number | string;
}

const RatingPill = ({ title, rating, outOf }: RatingPillProps) => {
  return (
    <div className="px-4  py-2 flex gap-2 border rounded-full">
      <div className="font-semibold">{title}</div>
      <div className="flex gap-1 items-center ml-2 text-main-color-900 font-medium">
        <StarIcon className="h-5 w-5 text-yellow-400" />
        <div>{rating}</div>/<div>{outOf}</div>
      </div>
    </div>
  );
};

export default RatingPill;
