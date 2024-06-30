import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getStatusStyles, statusOptions } from "./utils";
import { FolderArrowDownIcon } from "@heroicons/react/24/outline";
import { fetchJobApplications } from "@src/api/B2BAPI";
import { B2BAppDispatch, B2BRootState } from "@src/app/b2bStore";

const ResumeTab = ({ jobId }: { jobId: string }) => {
  const dispatch = useDispatch<B2BAppDispatch>();
  const jobApplications =
    useSelector(
      (state: B2BRootState) => state.candidateSummary.candidateSummaries
    ) || [];

  const renderScore = (score: number | null) => {
    if (score === null || score === undefined) {
      return <span className="text-gray-500">-</span>;
    }

    const formattedScore =
      score < 10 ? score.toString().padStart(2, "0") : score.toString();

    if (score < 5) {
      return (
        <span className="text-red-500">
          <span className="text-lg font-semibold">{formattedScore}</span>
        </span>
      );
    }

    if (score <= 8) {
      return (
        <span className="text-yellow-500">
          <span className="text-lg font-semibold">{formattedScore}</span>
        </span>
      );
    }

    return (
      <span className="text-green-500 flex items-center">
        <span className="ml-1 text-lg font-semibold">{formattedScore}</span>
      </span>
    );
  };

  useEffect(() => {
    dispatch(fetchJobApplications(jobId));
  }, [dispatch, jobId]);

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex gap-4 bg-gray-100 p-2 rounded-md mb-2">
        <div className="flex items-center w-1/4">
          <input type="checkbox" className="mr-2" /> Name
        </div>
        <div className="flex items-center w-1/6 justify-center">
          Relevance to JD
        </div>
        <div className="flex items-center w-1/6 justify-center">Education</div>
        <div className="flex items-center w-1/6 justify-center">
          Work Experience
        </div>
        <div className="flex items-center w-1/6 justify-center">
          Certifications
        </div>
        <div className="flex items-center w-1/6 justify-center">
          Overall Score
        </div>
        <div className="flex items-center w-1/5 justify-center">Status</div>
        <div className="flex items-center w-1/5 justify-center">Action</div>
      </div>

      {/* User Rows */}
      {jobApplications.map((application) => (
        <div
          key={application.candidateDetails.candidateId}
          className="flex gap-4 items-center py-2 border-b"
        >
          <div className="flex items-center w-1/4">
            <input type="checkbox" className="mr-2" />
            <div className="flex flex-col ml-2">
              <span>{application.candidateDetails.name ?? "-"}</span>
              <span className="text-gray-500 text-sm">
                {application.candidateDetails.email ?? "-"}
              </span>
            </div>
          </div>
          <div className="flex items-center w-1/6 justify-center">
            {renderScore(application.evaluationScores.resumeScores.overall) ??
              "-"}
          </div>
          <div className="flex items-center w-1/6 justify-center">
            {renderScore(application.evaluationScores.resumeScores.education) ??
              "-"}
          </div>
          <div className="flex items-center w-1/6 justify-center">
            {renderScore(
              application.evaluationScores.resumeScores.workExperience
            ) ?? "-"}
          </div>
          <div className="flex items-center w-1/6 justify-center">
            {renderScore(
              application.evaluationScores.resumeScores.certifications
            ) ?? "-"}
          </div>
          <div className="flex items-center w-1/6 justify-center">
            {renderScore(application.evaluationScores.resumeScores.overall) ??
              "-"}
          </div>
          <div className="flex items-center w-1/5 justify-center">
            <select
              value={application.candidateDetails.status}
              //   onChange={(e) => handleStatusChange(application.candidateDetails.candidateId, e.target.value)}
              className={`p-2 rounded-md ${getStatusStyles(
                application.candidateDetails.status
              )}`}
              disabled={
                application.candidateDetails.status === "In Progress" ||
                application.candidateDetails.status === "Rejected"
              }
            >
              <option value={application.candidateDetails.status}>
                {application.candidateDetails.status}
              </option>
              {statusOptions[application.candidateDetails.status]?.map(
                (status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                )
              )}
            </select>
          </div>
          <div className="flex items-center space-x-2 w-1/5 justify-center">
            <FolderArrowDownIcon
              className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
              //   onClick={() => window.open(application.candidateDetails.resumePath, "_blank")} //ask Prakhiyat about resume link
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResumeTab;
