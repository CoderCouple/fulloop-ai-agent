import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FolderArrowDownIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import {
  formatStatusDisplay,
  getStatusStyles,
  renderScore,
  statusOptions,
} from "./utils";
import {
  setSelectedCandidateId,
  updateCandidateStatus,
} from "../Store/candidateSummarySlice";
import HoverModal from "@src/Components/Client/Common/Modal/FeedbackModal";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import { fetchResume, updateCandidateStatusApi } from "../api/API";
import { CandidateStatus, PreScreeningScores, Tab } from "./const";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import FilterModal from "../Common/Modal/FilterModal";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/20/solid";
import SectionForNoData from "../Common/SectionForNoData/SectionForNoData";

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
  // @ts-ignore

  const [currentScoreType, setCurrentScoreType] = useState<
    keyof PreScreeningScores
  >("subjectMatterExpertise");
  const [hasAnyScores, setHasAnyScores] = useState(false);


  const handleStatusChange = async (candidateId: string, status: string) => {
    try {
      await updateCandidateStatusApi(jobId, [candidateId], status);
      dispatch(updateCandidateStatus({ candidateId, status }));
    } catch (error) {
      console.error("Error updating candidate status", error);
    }
  };

  const handleSortClick = (scoreType: keyof PreScreeningScores | "preScreenOverall") => {
    setCurrentScoreType(scoreType as keyof PreScreeningScores);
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

  const handleQAButton = (candidateId: string) => {
    navigate(PATHS.PRESCREEN_INTERVIEW);
    dispatch(setSelectedCandidateId(candidateId));
  };

  useEffect(() => {
    const checkForShortlistedCandidates = () => {
      return jobApplications.some(
        (application) =>
          application.candidateDetails.status ===
            CandidateStatus.PRE_SCREEN_REQUESTED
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
                onClick={() => handleSortClick("preScreenOverall")}
              />
            </th>
            <th className="p-2 text-center relative">
              Subject Matter{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("subjectMatterExpertise")}
              />
            </th>
            <th className="p-2 text-center relative">
              Primary Skill{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("primarySkillLevel")}
              />
            </th>
            <th className="p-2 text-center relative">
              Resume Authenticity{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-11 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("resumeAuthenticity")}
              />
            </th>
            <th className="p-2 text-center relative">
              Communication{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-11 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("communication")}
              />
            </th>
            <th className="p-2 text-center relative">
              Concept{" "}
              <AdjustmentsHorizontalIcon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-11 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                onClick={() => handleSortClick("conceptClarity")}
              />
            </th>

            <th className="p-2 text-center">Status</th>
            <th className="p-2 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {jobApplications
            .filter(
              (application) =>
                application.candidateDetails.status ===
                  "PRE_SCREEN_REQUESTED" && application.isVisible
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
                          .overall
                      }
                    >
                      {renderScore(
                        application.evaluationScores.preScreeningScores
                          ?.overall ?? null
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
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
                  <div className="flex gap-4 items-center">
                    <FolderArrowDownIcon
                      className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
                      onClick={() =>
                        handlePick(application.candidateDetails.candidateId)
                      }
                    />
                    <img
                      src="/assets/qa.jpeg"
                      alt="PreScreen QA"
                      className="w-10 h-10 cursor-pointer hover:scale-110 transition-all duration-300"
                      onClick={() =>
                        handleQAButton(application.candidateDetails.candidateId)
                      }
                    />
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      <div>
        {!hasAnyScores && (
          <SectionForNoData tab={Tab.TechScreening}/>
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

export default PrescreeningTab;
