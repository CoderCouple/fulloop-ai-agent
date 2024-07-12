import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bars3Icon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import {
  CandidateSummary,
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
  const [filteredData, setFilteredData] =
    useState<CandidateSummary[]>(jobApplications);
    //@ts-ignore
  const [currentScoreType, setCurrentScoreType] =
    useState<keyof CodingScores>("problemSolving");
  const navigate = useNavigate();

  const handleStatusChange = (candidateId: string, status: string) => {
    dispatch(updateCandidateStatus({ candidateId, status }));
  };

  useEffect(() => {
    setFilteredData(jobApplications); // Update filteredData when jobApplications change
  }, [jobApplications]);

  const handleSortClick = (
    scoreType: keyof CodingScores,
    scores: (number | null)[],
    applications: CandidateSummary[]
  ) => {
    if (scores) {
      const filteredScores = scores.filter(
        (score): score is number => score !== null
      );
      setSelectedScores(filteredScores);
      setCurrentScoreType(scoreType); // Set the current score type
      setFilteredData(applications); // Save applications for further use
      setIsModalOpen(true);
    }
  };

  // const handleApplyFilter = (filteredScores: number[]) => {
  //   // Map filtered scores back to full candidate objects using the current score type
  //   const newFilteredData: CandidateSummary[] = filteredScores
  //     .map((score) =>
  //       filteredData.find(
  //         (app) =>
  //           app?.evaluationScores.codingScores![currentScoreType] === score
  //       )
  //     )
  //     .filter((app): app is CandidateSummary => app !== undefined);
  //   setFilteredData(newFilteredData); // Update filteredData with filtered results
  // };

  const getCodingScores = (key: keyof CodingScores) => {
    return jobApplications
      .map((app) => app.evaluationScores.codingScores?.[key])
      .filter((score): score is number | null => score !== undefined);
  };

  const checkCandidateDetails = (candidateId: string) => {
    if (jobApplications.length > 0) {
      navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
      dispatch(setSelectedCandidateId(candidateId));
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 text-left">
              <input type="checkbox" className="mr-2" /> Name
            </th>
            <th className="p-2 text-center relative">
              Problem Solving{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "problemSolving",
                    getCodingScores("problemSolving"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Coding{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "coding",
                    getCodingScores("coding"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Time Management{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "timeManagement",
                    getCodingScores("timeManagement"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Debugging{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "debugging",
                    getCodingScores("debugging"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Optimization{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "optimization",
                    getCodingScores("optimization"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Communication{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "communication",
                    getCodingScores("communication"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Overall Score{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "overall",
                    getCodingScores("overall"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center">Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredData
            .filter(
              (application) =>
                application.candidateDetails.status ===
                  "CODING_INTERVIEW_COMPLETED" ||
                application.candidateDetails.status === "HIRE" ||
                application.candidateDetails.status === "REJECTED"
            )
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
                      application.candidateDetails.status === "HIRED" ||
                      application.candidateDetails.status === "REJECTED"
                    }
                  >
                    <option value={application.candidateDetails.status}>
                      {formatStatusDisplay(application.candidateDetails.status)}
                    </option>
                    {statusOptions[application.candidateDetails.status]?.map(
                      (status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      )
                    )}
                  </select>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      {/* <FilterModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApply={handleApplyFilter}
        data={selectedScores} // Pass the selectedScores array instead of jobApplications
      /> */}
    </div>
  );
};

export default CodingTab;
