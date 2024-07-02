import React from "react";

interface ProgressBarCardProps {
  title: string;
  value: number;
  max: number;
}

const ProgressBarCard: React.FC<ProgressBarCardProps> = ({
  title,
  value,
  max,
}) => {
  const percentage = (value / max) * 100;

  const progressBarColor = "#473BCE";

  return (
    <div className="flex items-center space-x-4 p-2 bg-white rounded-lg w-full">
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center mb-1">
            <div
              className="w-2 h-2 bg-main-color-800 rounded-full mr-2"
              style={{ backgroundColor: progressBarColor }}
            ></div>
            <span className="text-gray-700 font-medium">{title}</span>
          </div>
          <span className="text-gray-700 font-medium">{value}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-main-color-800 h-2 rounded-full"
            style={{
              width: `${percentage}%`,
              backgroundColor: progressBarColor,
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default ProgressBarCard;
