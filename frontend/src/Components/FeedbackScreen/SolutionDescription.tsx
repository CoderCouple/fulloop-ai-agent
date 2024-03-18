import React from 'react';
import clsx from "clsx";

enum DescriptionType {
  PRO = "PRO",
  CON = "CON",
  NORMAL = "NORMAL",
}

interface SolutionDescriptionProps {
  title: String,
  items: string[],
  type: DescriptionType;
}

const getColorClass = (type: DescriptionType) => {
  switch (type) {
    case DescriptionType.PRO:
      return 'text-green-600'; // Green for PRO
    case DescriptionType.CON:
      return 'text-red-600'; // Red for CON
    default:
      return 'text-gray-900'; // Default color for NORMAL
  }
};

const SolutionDescription: React.FC<SolutionDescriptionProps> = ({title, items, type}) => {
  return (
    <div className="m-2 block max-w-4xl rounded-lg border border-gray-200 bg-white p-6 shadow">
      <h5 className={clsx(getColorClass(type),"mb-2 text-2xl font-bold tracking-tight")}>{title} :</h5>
      <ul className="list-disc list-inside">
        {items.map((item, index) => (
          <li key={index} className= {clsx(getColorClass(type),"font-normal")}>{item}</li>
        ))}
      </ul>
    </div>
  );
};

export default SolutionDescription;