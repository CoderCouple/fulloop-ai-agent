import React from "react";

interface ExpandedCandidateSummaryProps {
  overallSummary: string;
}

const ExpandedCandidateSummary: React.FC<ExpandedCandidateSummaryProps> = ({
  overallSummary,
}) => {
  return (
    <div className="bg-main-color-50 rounded-lg p-4 mt-4">
      <div className="text-gray-700 text-base">
        <p>{overallSummary}</p>
      </div>
    </div>
  );
};

export default ExpandedCandidateSummary;
