import React from 'react';
import clsx from "clsx";

export enum CriterionType {
  PRO = "PRO",
  CON = "CON",
  NORMAL = "NORMAL",
}

export interface CriterionProp {
  title: String,
  items: string[],
  type: CriterionType;
}

const getColorClass = (type: CriterionType) => {
  switch (type) {
    case CriterionType.PRO:
      return 'text-green-600'; // Green for PRO
    case CriterionType.CON:
      return 'text-red-600'; // Red for CON
    default:
      return 'text-gray-900'; // Default color for NORMAL
  }
};

const Criterion: React.FC<CriterionProp> = ({title, items, type}) => {
  return (
    <div className="m-2 block w-full rounded-lg bg-white p-6 ">
      <h5 className={clsx(getColorClass(type),"mb-2 text-2xl font-bold tracking-tight")}>{title} :</h5>
      <ul className="list-disc list-inside">
        {items.map((item, index) => (
          <li key={index} className= {clsx(getColorClass(type),"font-normal")}>{item}</li>
        ))}
      </ul>
    </div>
  );
};

export default Criterion;