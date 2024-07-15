import { ChevronRightIcon } from "@heroicons/react/20/solid";
import React from "react";

interface StatusCardProps {
  bgColor?: string;
  hoverColor?: string;
  iconSrc?: string;
  count: number;
  label?: string;
  onClick?: () => void;
}

const StatusCard: React.FC<StatusCardProps> = ({
  bgColor,
  hoverColor,
  iconSrc,
  count,
  label,
  onClick,
}) => {
  return (
    <div
      className={`gap-2 border rounded-md p-2 flex justify-center items-center cursor-pointer transition-all duration-300 ${bgColor} hover:${hoverColor}`}
      onClick={onClick}
    >
      <div className="border rounded-md bg-white-50 p-2 flex justify-center items-center">
        <img src={iconSrc} alt={label} />
      </div>
      <div className="flex flex-col">
        <span className="font-bold">{count >= 0 ? count : "-"}</span>
        <span>{label}</span>
      </div>
      <ChevronRightIcon className="w-5 h-5 text-gray-400 ml-8" />
    </div>
  );
};

export default StatusCard;
