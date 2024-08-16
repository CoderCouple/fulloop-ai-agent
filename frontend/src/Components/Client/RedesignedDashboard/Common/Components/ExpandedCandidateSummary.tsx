import { SparklesIcon } from "@heroicons/react/20/solid";
import React from "react";

interface ExpandedCandidateSummaryProps {
  overallSummary: string;
}

const ExpandedCandidateSummary: React.FC<ExpandedCandidateSummaryProps> = ({
  overallSummary,
}) => {
  return (
    <div className="bg-primary-100 rounded-lg p-4 mt-4">
      <div className="text-gray-700 text-base flex items-start">
        <div className="flex-shrink-0">
          <SparklesIcon className="text-primary-900 h-5 w-5" />
        </div>
        <span className="ml-2">{overallSummary}</span>
      </div>
    </div>
  );
};

export default ExpandedCandidateSummary;
