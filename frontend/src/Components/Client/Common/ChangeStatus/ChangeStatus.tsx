import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { B2BRootState } from "@src/Components/Client/b2bStore";
import { fetchCandidateSummary } from "src/Components/Client/api/API";
import { setCandidateSummaries } from "@src/Components/Client/Store/candidateSummarySlice";
import { filterAndSortCandidates } from "@src/Components/Client/Dashboard/FilterSort/FilterAndSort";

interface CandidateDetails {
  candidateId: string;
  status: string;
}

interface ChangeStatusProps {
  application: {
    candidateDetails: CandidateDetails;
  };
  handleStatusChange: (candidateId: string, newStatus: string) => void;
  getStatusStyles: (status: string) => string;
  formatStatusDisplay: (status: string) => string;
  statusOptions: { [key: string]: string[] };
}

const ChangeStatus: React.FC<ChangeStatusProps> = ({
  application,
  handleStatusChange,
  getStatusStyles,
  formatStatusDisplay,
  statusOptions,
}) => {
  const dispatch = useDispatch();
  const client_redux = useSelector((state: B2BRootState) => state.client);

  const refreshScores = async () => {
    try {
      const jobID = useSelector(
        (state: B2BRootState) => state.job.selectedJobId
      );
      const summaries = await fetchCandidateSummary(jobID);
      dispatch(setCandidateSummaries(summaries));
      await new Promise((resolve) => setTimeout(resolve, 0));

      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
        "relevanceToJD",
        "relevanceToJD",
        "No Condition",
        "",
        "",
        "ascending"
      );
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  useEffect(() => {
    refreshScores();
  }, []);

  return (
    <td className="p-2 text-center relative">
      <div className="group relative w-max inline-block">
        <select
          value={application.candidateDetails.status}
          onChange={(e) =>
            handleStatusChange(
              application.candidateDetails.candidateId,
              e.target.value
            )
          }
          className={`p-2 rounded-md ${getStatusStyles(
            application.candidateDetails.status
          )}`}
          disabled={application.candidateDetails.status === "In Progress"}
        >
          <option value={application.candidateDetails.status}>
            {formatStatusDisplay(application.candidateDetails.status)}
          </option>
          {statusOptions[application.candidateDetails.status]?.map((status) => (
            <option key={status} value={status}>
              {formatStatusDisplay(status)}
            </option>
          ))}
        </select>
        <div className="hidden xl:hidden group-hover:block absolute -top-10 left-0 bg-white-50 border border-gray-300 rounded-md shadow-lg p-2">
          <span className="text-sm text-gray-700">
            {formatStatusDisplay(application.candidateDetails.status)}
          </span>
        </div>
      </div>
    </td>
  );
};

export default ChangeStatus;
