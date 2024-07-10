import { MinusCircleIcon, PlusCircleIcon } from "@heroicons/react/20/solid";

interface ProsConsCardProps {
  isPositive?: Boolean;
  bulletPoints?: string[];
  key: number;
}

const ProsConsCard = ({
  isPositive,
  bulletPoints = [],
  key,
}: ProsConsCardProps) => {
  return (
    <div
      className="w-[50%] border border-solid p-4 rounded-xl flex flex-col"
      key={key}
    >
      <div className="font-semibold mb-2 border border-l-0 border-r-0 border-t-0 pb-1">
        {isPositive ? "Positives" : "Negatives"}
      </div>
      {bulletPoints.map((bulletPoint) => (
        <div className="flex">
          {isPositive ? (
            <div className="mt-1 mr-1 text-green-600">
              <PlusCircleIcon className="-ml-0.5 h-5 w-5" />
            </div>
          ) : (
            <div className="mt-1 mr-1 text-red-600">
              <MinusCircleIcon className="-ml-0.5 h-5 w-5" />{" "}
            </div>
          )}

          <div className="mb-1">{bulletPoint}</div>
        </div>
      ))}
    </div>
  );
};

export default ProsConsCard;
