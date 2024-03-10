interface CircularProgressBarProps {
  progress: number; // Progress should be a number between 0 and 100
}

const CircularProgressBar: React.FC<CircularProgressBarProps> = ({
  progress,
}) => {
  const radius = 50;
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex items-center justify-center relative w-full h-full">
      <svg height={radius * 2} width={radius * 2}>
        <circle
          stroke="gray"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="text-gray-300"
        />
        <circle
          className="progress-circle text-blue-500 stroke-current" // Tailwind classes for stroke color
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{
            strokeDashoffset,
            transform: "rotate(-90deg)",
            transformOrigin: "50% 50%",
            animation: "progressAnimation 2s ease-out forwards",
            // '--progress': strokeDashoffset, // Use the CSS custom property
          }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <span
        className="absolute text-sm text-center w-full"
        style={{ top: "50%", transform: "translateY(-50%)" }}
      >
        {progress}%
      </span>
    </div>
  );
};

export default CircularProgressBar;
