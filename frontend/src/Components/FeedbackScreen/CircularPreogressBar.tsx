import React from "react";
import {
  CircularProgressbarWithChildren,
  buildStyles,
} from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

export interface CircularProgressBarProps {
  value: number; // Value of the progress bar, e.g., 75 for 75%
  hireStatus: string;
}

const CircularProgressBar: React.FC<CircularProgressBarProps> = ({
  value,
  hireStatus,
}) => {
  return (
    <div className="w-40 h-40">
      {" "}
      {/* Adjust size as needed using Tailwind CSS */}
      <CircularProgressbarWithChildren
        value={value}
        styles={buildStyles({
          // Customize the path, i.e., the "completed progress"
          pathColor: `rgba(255, 255, 255, ${value / 100})`,
          // Whether to use rounded or flat corners on the ends - can use 'butt' or 'round'
          strokeLinecap: "round",
          // Customize transition animation
          pathTransition: "stroke-dashoffset 0.5s ease 0s",
          // Set the background (trail) to white
          trailColor: "#C22B20",
          // Customize the text
          textColor: "#C22B20",
          // Set the background of the entire component to white
          backgroundColor: "#FFFFFF",
        })}
      >
        {/* Value text */}
        <div
          className="text-center text-white"
          style={{ fontSize: 20, marginTop: -15 }}
        >
          {`${value}%`}
        </div>

        {/* Status text */}
        <div
          className="text-center text-white"
          style={{ fontSize: 20, marginTop: 5 }}
        >
          {hireStatus}
        </div>
      </CircularProgressbarWithChildren>
    </div>
  );
};

export default CircularProgressBar;
