import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FolderArrowDownIcon } from "@heroicons/react/24/outline";
import { PATHS } from "@src/Shared/const.ts";
import { useNavigate } from "react-router-dom";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import {
  setSelectedCandidateId,
  updateCandidateStatus,
} from "../Store/candidateSummarySlice";
import HoverModal from "@src/Components/Client/Common/Modal/FeedbackModal";
import FilterModal from "@src/Components/Client/Common/Modal/FilterModal";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import {
  formatStatusDisplay,
  getStatusStyles,
  renderScore,
  statusOptions,
} from "./utils";
import { fetchResume, updateCandidateStatusApi } from "../api/API";
import Spinner from "@src/Shared/Spinner/Spinner";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/20/solid";
import { CandidateStatus, Tab } from "./const";
import SectionForNoData from "../Common/SectionForNoData/SectionForNoData";

export interface ResumeScores {
  overall: number | null;
  relevanceToJD: number | null;
  education: number | null;
  workExperience: number | null;
  certifications: number | null;
  yearsOfExperience: number | null;
}

type WorkExperience = {
  company: string;
  dates: string;
  jobTitle: string;
  responsibilities: string[];
};

const ResumeTab = ({}: { jobId: string }) => {
  const dispatch = useDispatch<B2BAppDispatch>();
  const jobApplications =
    useSelector(
      (state: B2BRootState) => state.candidateSummary.candidateSummaries
    ) || [];
  const navigate = useNavigate();
  const jobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );
  const [hasAnyScores, setHasAnyScores] = useState(false);


  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentScoreType, setCurrentScoreType] =
    useState<keyof ResumeScores>("relevanceToJD");
  const [loading, setLoading] = useState(false);

  const handleSortClick = (
    scoreType: keyof ResumeScores | "yearsOfExperience"
  ) => {
    setCurrentScoreType(scoreType as keyof ResumeScores);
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

  const handlePick = async (candidateId: string) => {
    try {
      const response = await fetchResume(candidateId, jobId);
      window.open(response.data.result.preSignedUrl, "_blank");
    } catch (error) {
      console.log(error);
      throw new Error("Failed to get resume url");
    }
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
            CandidateStatus.RESUME_REVIEWED
      );
    };
    setHasAnyScores(checkForShortlistedCandidates());
  }, [jobApplications]);

  const handleStatusChange = async (candidateId: string, status: string) => {
    try {
      setLoading(true);
      await updateCandidateStatusApi(jobId, [candidateId], status);
      setLoading(false);
      dispatch(updateCandidateStatus({ candidateId, status }));
    } catch (error) {
      setLoading(false);
      console.error("Error updating candidate status", error);
    }
  };

  const formatWorkExperience = (workExperience: WorkExperience[]): string => {
    if (!Array.isArray(workExperience)) return "";
    return workExperience
      .map((exp) => exp.company)
      .join(workExperience.length > 1 ? ", " : "");
  };

  return (
    <>
      {loading ? (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
          <Spinner height={28} width={28} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-100">
              <tr>
                <th></th>
                <th></th>

                <th className="p-2 text-center text-xl" colSpan={5}>
                  Ratings & Scores
                </th>
                <th></th>
                <th></th>
              </tr>
              <tr>
                <th className="p-2 text-left" rowSpan={2}>
                  <input type="checkbox" className="mr-2" /> Name
                </th>
                <th className="p-2 text-center relative" rowSpan={2}>
                  Years of Experience{" "}
                  <AdjustmentsHorizontalIcon
                    className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-12 -top-0 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                    onClick={() => handleSortClick("yearsOfExperience")}
                  />
                </th>
                <th className="p-2 text-center relative">
                  Overall{" "}
                  <AdjustmentsHorizontalIcon
                    className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-8 top-0 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                    onClick={() => handleSortClick("overall")}
                  />
                </th>
                <th className="p-2 text-center relative">
                  Experience{" "}
                  <AdjustmentsHorizontalIcon
                    className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-8 top-0 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                    onClick={() => handleSortClick("workExperience")}
                  />
                </th>
                <th className="p-2 text-center relative">
                  Relevance to JD{" "}
                  <AdjustmentsHorizontalIcon
                    className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-8 top-0 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                    onClick={() => handleSortClick("relevanceToJD")}
                  />
                </th>
                <th className="p-2 text-center relative">
                  Education{" "}
                  <AdjustmentsHorizontalIcon
                    className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-8 top-0 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                    onClick={() => handleSortClick("education")}
                  />
                </th>
                <th className="p-2 text-center relative">
                  Certification{" "}
                  <AdjustmentsHorizontalIcon
                    className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-8 top-0 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                    onClick={() => handleSortClick("certifications")}
                  />
                </th>
                <th className="p-2 text-center" rowSpan={2}>
                  Status
                </th>
                <th className="p-2 text-center" rowSpan={2}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {jobApplications
                .filter(
                  (application) =>
                    application.candidateDetails.status === "RESUME_REVIEWED" &&
                    application.isVisible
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
                        <span className="text-gray-500 text-sm cursor-pointer">
                          {application.candidateDetails.email ?? "-"}
                        </span>
                      </div>
                    </td>
                    <td className="p-2 text-center cursor-pointer">
                      <div className="flex justify-center items-center">
                        <HoverModal
                          feedback={formatWorkExperience(
                            application.candidateDetails.resumeDetails
                              .workExperience
                          )}
                        >
                          {renderScore(
                            application.candidateDetails.workExperience
                          ) ?? (
                            <span className="text-gray-400 text-4xl">-</span>
                          )}
                        </HoverModal>
                      </div>
                    </td>
                    <td className="p-2 text-center border-l cursor-pointer">
                      <div className="flex justify-center items-center">
                        <HoverModal
                          feedback={
                            application.evaluationFeedbacks.resumeFeedback
                              .overall
                          }
                        >
                          {renderScore(
                            application.evaluationScores.resumeScores.overall
                          ) ?? (
                            <span className="text-gray-400 text-4xl">-</span>
                          )}
                        </HoverModal>
                      </div>
                    </td>
                    <td className="p-2 text-center cursor-pointer">
                      <div className="flex justify-center items-center">
                        <HoverModal
                          feedback={
                            application.evaluationFeedbacks.resumeFeedback
                              .workExperience
                          }
                        >
                          {renderScore(
                            application.evaluationScores.resumeScores
                              .workExperience
                          ) ?? (
                            <span className="text-gray-400 text-4xl">-</span>
                          )}
                        </HoverModal>
                      </div>
                    </td>
                    <td className="p-2 text-center align-middle cursor-pointer">
                      <div className="flex justify-center items-center">
                        <HoverModal
                          feedback={
                            application.evaluationFeedbacks.resumeFeedback
                              .relevanceToJD
                          }
                        >
                          {renderScore(
                            application.evaluationScores.resumeScores
                              .relevanceToJD
                          ) ?? (
                            <span className="text-gray-400 text-4xl">-</span>
                          )}
                        </HoverModal>
                      </div>
                    </td>
                    <td className="p-2 text-center align-middle cursor-pointer">
                      <div className="flex justify-center items-center">
                        <HoverModal
                          feedback={
                            application.evaluationFeedbacks.resumeFeedback
                              .education
                          }
                        >
                          {renderScore(
                            application.evaluationScores.resumeScores.education
                          ) ?? (
                            <span className="text-gray-400 text-4xl">-</span>
                          )}
                        </HoverModal>
                      </div>
                    </td>
                    <td className="p-2 text-center border-r cursor-pointer">
                      <div className="flex justify-center items-center">
                        <HoverModal
                          feedback={
                            application.evaluationFeedbacks.resumeFeedback
                              .certifications
                          }
                        >
                          {renderScore(
                            application.evaluationScores.resumeScores
                              .certifications
                          ) ?? (
                            <span className="text-gray-400 text-4xl">-</span>
                          )}
                        </HoverModal>
                      </div>
                    </td>
                    <td className="p-2 text-center relative">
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
                        data-tooltip-target={`tooltip-${application.candidateDetails.candidateId}`}
                      >
                        <option value={application.candidateDetails.status}>
                          {formatStatusDisplay(
                            application.candidateDetails.status
                          )}
                        </option>
                        {statusOptions[
                          application.candidateDetails.status
                        ]?.map((status) => (
                          <option key={status} value={status}>
                            {formatStatusDisplay(status)}
                          </option>
                        ))}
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
          <div>
        {!hasAnyScores && (
          <SectionForNoData tab={Tab.Resume}/>
        )}
      </div>

          <FilterModal
            open={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onApply={handleApplyFilter}
          />
        </div>
      )}
    </>
  );
};

export default ResumeTab;
