import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bars3Icon, FolderArrowDownIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import {
  formatStatusDisplay,
  getStatusStyles,
  renderScore,
  statusOptions,
} from "./utils";
import {
  CandidateSummary,
  setSelectedCandidateId,
  updateCandidateStatus,
} from "../Store/candidateSummarySlice";
import HoverModal from "@src/Components/Client/Common/Modal/FeedbackModal";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import { fetchResume, updateCandidateStatusApi } from "../api/API";

export interface PreScreeningScores {
  subjectMatterExpertise: number | null;
  primarySkillLevel: number | null;
  resumeAuthenticity: number | null;
  communication: number | null;
  conceptClarity: number | null;
  overall: number | null;
}

const PrescreeningTab = () => {
  const dispatch = useDispatch<B2BAppDispatch>();
  const jobApplications =
    useSelector(
      (state: B2BRootState) => state.candidateSummary.candidateSummaries
    ) || [];
  const jobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );
  // @ts-ignore
  const [isModalOpen, setIsModalOpen] = useState(false);
  // @ts-ignore

  const [selectedScores, setSelectedScores] = useState<number[]>([]);
  const [filteredData, setFilteredData] =
    useState<CandidateSummary[]>(jobApplications);
  // @ts-ignore

  const [currentScoreType, setCurrentScoreType] = useState<
    keyof PreScreeningScores
  >("subjectMatterExpertise");

  const handleStatusChange = async (candidateId: string, status: string) => {
    try {
      await updateCandidateStatusApi(jobId, [candidateId], status);
      dispatch(updateCandidateStatus({ candidateId, status }));
    } catch (error) {
      console.error("Error updating candidate status", error);
    }
  };

  useEffect(() => {
    setFilteredData(jobApplications); // Update filteredData when jobApplications change
  }, [jobApplications]);

  const handleSortClick = (
    scoreType: keyof PreScreeningScores,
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
  //           app?.evaluationScores.preScreeningScores![currentScoreType] ===
  //           score
  //       )
  //     )
  //     .filter((app): app is CandidateSummary => app !== undefined);
  //   setFilteredData(newFilteredData); // Update filteredData with filtered results
  // };

  const getPreScreeningScores = (key: keyof PreScreeningScores) => {
    return jobApplications
      .map((app) => app.evaluationScores.preScreeningScores?.[key])
      .filter((score): score is number | null => score !== undefined);
  };

  const navigate = useNavigate();

  const checkCandidateDetails = (candidateId: string) => {
    if (jobApplications.length > 0) {
      navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
      dispatch(setSelectedCandidateId(candidateId));
    }
  };

  const handlePick = async (candidateId: string) => {
    try {
      const response = await fetchResume(candidateId, jobId);
      window.open(response.data.result.preSignedUrl, "_blank");
    } catch (error) {
      console.log(error);
      throw new Error("Failed to get resume url");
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
              Subject Matter{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "subjectMatterExpertise",
                    getPreScreeningScores("subjectMatterExpertise"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Primary Skill{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "primarySkillLevel",
                    getPreScreeningScores("primarySkillLevel"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Resume Authenticity{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "resumeAuthenticity",
                    getPreScreeningScores("resumeAuthenticity"),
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
                    getPreScreeningScores("communication"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Concept{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "conceptClarity",
                    getPreScreeningScores("conceptClarity"),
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
                    getPreScreeningScores("overall"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center">Status</th>
            <th className="p-2 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredData
            .filter(
              (application) =>
                application.candidateDetails.status ===
                  "PRE_SCREEN_REQUESTED"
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
                    className="bg-green-100 rounded-full w-10 h-10 flex justify-center items-center cursor-pointer"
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
                        application.evaluationFeedbacks.preScreeningFeedback
                          .subjectMatterExpertise
                      }
                    >
                      {renderScore(
                        application.evaluationScores.preScreeningScores
                          ?.subjectMatterExpertise ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.preScreeningFeedback
                          .primarySkillLevel
                      }
                    >
                      {renderScore(
                        application.evaluationScores.preScreeningScores
                          ?.primarySkillLevel ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.preScreeningFeedback
                          .resumeAuthenticity
                      }
                    >
                      {renderScore(
                        application.evaluationScores.preScreeningScores
                          ?.resumeAuthenticity ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.preScreeningFeedback
                          .communication
                      }
                    >
                      {renderScore(
                        application.evaluationScores.preScreeningScores
                          ?.communication ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.preScreeningFeedback
                          .conceptClarity
                      }
                    >
                      {renderScore(
                        application.evaluationScores.preScreeningScores
                          ?.conceptClarity ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    {renderScore(
                      application.evaluationScores.preScreeningScores
                        ?.overall ?? null
                    ) ?? <span className="text-gray-400 text-4xl">-</span>}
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
                <td className="p-2 text-center flex justify-center items-center">
                  <FolderArrowDownIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
                    onClick={() =>
                      handlePick(application.candidateDetails.candidateId)
                    }
                  />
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

export default PrescreeningTab;
