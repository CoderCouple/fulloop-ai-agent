import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import {
  setSelectedCandidateId,
  updateCandidateStatus,
} from "../Store/candidateSummarySlice";
import HoverModal from "@src/Components/Client/Common/Modal/FeedbackModal";
// import FilterModal from "@src/Components/Client/Common/Modal/FilterModal";
import {
  formatStatusDisplay,
  getStatusStyles,
  renderScore,
  statusOptions,
} from "./utils";
import { updateCandidateStatusApi } from "../api/API";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import FilterModal from "../Common/Modal/FilterModal";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/20/solid";
import SectionForNoData from "../Common/SectionForNoData/SectionForNoData";
import { CandidateStatus, Tab } from "./const";

export interface CodingScores {
  problemSolving: number | null;
  coding: number | null;
  timeManagement: number | null;
  debugging: number | null;
  optimization: number | null;
  communication: number | null;
  overall: number | null;
}

const CodingTab = () => {
  const dispatch = useDispatch<B2BAppDispatch>();
  const jobApplications =
    useSelector(
      (state: B2BRootState) => state.candidateSummary.candidateSummaries
    ) || [];
  // @ts-ignore
  const [isModalOpen, setIsModalOpen] = useState(false);
  //@ts-ignore
  const [selectedScores, setSelectedScores] = useState<number[]>([]);

  //@ts-ignore
  const [currentScoreType, setCurrentScoreType] =
    useState<keyof CodingScores>("problemSolving");
  const navigate = useNavigate();
  const [hasAnyScores, setHasAnyScores] = useState(false);

  const jobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );

  const handleStatusChange = async (candidateId: string, status: string) => {
    try {
      await updateCandidateStatusApi(jobId, [candidateId], status);
      dispatch(updateCandidateStatus({ candidateId, status }));
    } catch (error) {
      console.error("Error updating candidate status", error);
    }
  };

  const handleSortClick = (scoreType: keyof CodingScores | "codingOverall") => {
    setCurrentScoreType(scoreType as keyof CodingScores);
    setIsModalOpen(true);
  };

  const handleApplyFilter = (
    condition: string,
    conditionValue: string,
    conditionValue2: string,
    sortOrder: string
  ) => {
    filterAndSortCandidates(
      dispatch,
      jobApplications,
      currentScoreType,
      condition,
      conditionValue,
      conditionValue2,
      sortOrder
    );
    setIsModalOpen(false);
  };

  const checkCandidateDetails = (candidateId: string) => {
    if (jobApplications.length > 0) {
      navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
      dispatch(setSelectedCandidateId(candidateId));
    }
  };

  useEffect(() => {
    const checkForShortlistedCandidates = () => {
      return jobApplications.some(
        (application) =>
          application.candidateDetails.status ===
            CandidateStatus.CODING_INTERVIEW_REQUESTED
      );
    };
    setHasAnyScores(checkForShortlistedCandidates());
  }, [jobApplications]);

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 text-left">
              <input type="checkbox" className="mr-2" /> Name
            </th>
            <th className="p-2 text-center relative py-6">
              Overall Score{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("codingOverall")}
              />
            </th>
            <th className="p-2 text-center relative">
              Problem Solving{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("problemSolving")}
              />
            </th>
            <th className="p-2 text-center relative">
              Coding{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("coding")}
              />
            </th>
            <th className="p-2 text-center relative">
              Time Management{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("timeManagement")}
              />
            </th>
            <th className="p-2 text-center relative">
              Debugging{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("debugging")}
              />
            </th>
            <th className="p-2 text-center relative">
              Optimization{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("optimization")}
              />
            </th>
            <th className="p-2 text-center relative">
              Communication{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("communication")}
              />
            </th>

            <th className="p-2 text-center">Status</th>
          </tr>
        </thead>
        <tbody>
          {jobApplications
            .filter(
              (application) =>
                application.candidateDetails.status ===
                  "CODING_INTERVIEW_REQUESTED" && application.isVisible
            )
            .sort((a, b) => a.order - b.order)
            .map((application) => (
              <tr
                key={application.candidateDetails.candidateId}
                className="border-b"
              >
                <td className="p-2 flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <div
                    onClick={() =>
                      checkCandidateDetails(
                        application.candidateDetails.candidateId
                      )
                    }
                    className="bg-green-100 rounded-full w-10 h-10 flex justify-center cursor-pointer items-center"
                  >
                    <p className="flex justify-center items-center align-middle">
                      {application.candidateDetails.name &&
                        application.candidateDetails.name[0]}
                    </p>
                  </div>
                  <div
                    onClick={() =>
                      checkCandidateDetails(
                        application.candidateDetails.candidateId
                      )
                    }
                    className="flex flex-col ml-2 cursor-pointer"
                  >
                    <span className="whitespace-nowrap">
                      {application.candidateDetails.name ?? "-"}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {application.candidateDetails.email ?? "-"}
                    </span>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.codingFeedback.overall
                      }
                    >
                      {renderScore(
                        application.evaluationScores.codingScores?.overall ??
                          null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.codingFeedback
                          .problemSolving
                      }
                    >
                      {renderScore(
                        application.evaluationScores.codingScores
                          ?.problemSolving ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.codingFeedback.coding
                      }
                    >
                      {renderScore(
                        application.evaluationScores.codingScores?.coding ??
                          null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.codingFeedback
                          .timeManagement
                      }
                    >
                      {renderScore(
                        application.evaluationScores.codingScores
                          ?.timeManagement ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.codingFeedback.debugging
                      }
                    >
                      {renderScore(
                        application.evaluationScores.codingScores?.debugging ??
                          null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.codingFeedback
                          .optimization
                      }
                    >
                      {renderScore(
                        application.evaluationScores.codingScores
                          ?.optimization ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.codingFeedback
                          .communication
                      }
                    >
                      {renderScore(
                        application.evaluationScores.codingScores
                          ?.communication ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>

                <td className="p-2 text-center">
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
                    disabled={
                      application.candidateDetails.status === "In Progress"
                    }
                  >
                    <option value={application.candidateDetails.status}>
                      {formatStatusDisplay(application.candidateDetails.status)}
                    </option>
                    {statusOptions[application.candidateDetails.status]?.map(
                      (status) => (
                        <option key={status} value={status}>
                          {formatStatusDisplay(status)}
                        </option>
                      )
                    )}
                  </select>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      <div>
        {!hasAnyScores && (
          <SectionForNoData tab={Tab.Coding}/>
        )}
      </div>
      <FilterModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApply={handleApplyFilter}
      />
    </div>
  );
};

export default CodingTab;
