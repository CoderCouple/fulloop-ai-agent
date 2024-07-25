import { useEffect, useState } from "react";
import { FolderArrowDownIcon } from "@heroicons/react/24/outline";
import { PATHS } from "@src/Shared/const.ts";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import { setSelectedCandidateId } from "../Store/candidateSummarySlice";
import HoverModal from "@src/Components/Client/Common/Modal/FeedbackModal";
import { renderScore, renderStatus } from "./utils";
import axios from "axios";
import { BACKEND_API_BASE_URL } from "../api/API";
import { CandidateStatus, OverallScores, Tab } from "./const";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import FilterModal from "../Common/Modal/FilterModal";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/20/solid";
import SectionForNoData from "../Common/SectionForNoData/SectionForNoData";

const OverallTab = () => {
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

  const [currentScoreType, setCurrentScoreType] =
    useState<keyof OverallScores>("overallScore");
  const navigate = useNavigate();
  const dispatch = useDispatch<B2BAppDispatch>();
  const [hasAnyScores, setHasAnyScores] = useState(false);

  const handlePick = async (candidateId: string) => {
    // const pdfPath = "/assets/resume/Resume_Payal_Fofadiya_2023.pdf";
    try {
      const response = await axios.get<{
        result: { preSignedUrl: string };
        statusCode: number;
      }>(
        `${BACKEND_API_BASE_URL}/resume/preSignedUrl?jobId=${jobId}&candidateId=${candidateId}`
      );
      window.open(response.data.result.preSignedUrl, "_blank");
    } catch (error) {
      console.log(error);
      throw new Error("Failed to get resume url");
    }
  };

  const handleSortClick = (scoreType: keyof OverallScores) => {
    setCurrentScoreType(scoreType as keyof OverallScores);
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

  const handleQAButton = (candidateId: string) => {
    navigate(PATHS.PRESCREEN_INTERVIEW);
    dispatch(setSelectedCandidateId(candidateId));
  };

  useEffect(() => {
    const checkForShortlistedCandidates = () => {
      return jobApplications.some(
        (application) =>
          application.candidateDetails.status ===
            CandidateStatus.RESUME_REVIEWED ||
          application.candidateDetails.status === CandidateStatus.APPLIED ||
          application.candidateDetails.status === CandidateStatus.SHORTLISTED ||
          application.candidateDetails.status === CandidateStatus.REJECTED ||
          application.candidateDetails.status ===
            CandidateStatus.PRE_SCREEN_REQUESTED ||
          application.candidateDetails.status ===
            CandidateStatus.CODING_INTERVIEW_REQUESTED
      );
    };
    setHasAnyScores(checkForShortlistedCandidates());
  }, [jobApplications]);

  return (
    <div className="overflow-x-auto">
      {hasAnyScores && (
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">
                <input type="checkbox" className="mr-2" /> Name
              </th>
              {/* <th className="p-2 text-center">Job Title</th> */}
              <th className="p-2 text-center relative py-6">
                Overall{" "}
                <AdjustmentsHorizontalIcon
                  className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-7 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                  onClick={() => handleSortClick("overallScore")}
                />
              </th>
              <th className="p-2 text-center relative">
                Resume{" "}
                <AdjustmentsHorizontalIcon
                  className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-7 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                  onClick={() => handleSortClick("resumeOverall")}
                />
              </th>
              <th className="p-2 text-center relative">
                Pre Screen{" "}
                <AdjustmentsHorizontalIcon
                  className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-7 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                  onClick={() => handleSortClick("preScreenOverall")}
                />
              </th>
              <th className="p-2 text-center relative">
                Coding{" "}
                <AdjustmentsHorizontalIcon
                  className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute right-7 top-4 2xl:top-1/2 2xl:-right-1 transform -translate-y-1/2"
                  onClick={() => handleSortClick("codingOverall")}
                />
              </th>

              <th className="py-2">Status</th>
              <th className="p-2 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {jobApplications
              .filter((application) => application.isVisible)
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
                  {/* <td className="p-2 text-center align-middle">
                Software Engineer{" "}
              </td> */}
                  <td className="p-2 text-center">
                    <div className="flex justify-center items-center">
                      <HoverModal
                        feedback={
                          application.evaluationFeedbacks.overallFeedback
                        }
                      >
                        {renderScore(
                          application.evaluationScores.overallScore
                        ) ?? <span className="text-gray-400 text-4xl">-</span>}
                      </HoverModal>
                    </div>
                  </td>
                  <td className="p-2 text-center align-middle">
                    <div className="flex justify-center items-center">
                      <HoverModal
                        feedback={
                          application.evaluationFeedbacks.resumeFeedback.overall
                        }
                      >
                        {renderScore(
                          application.evaluationScores.resumeScores.overall
                        ) ?? <span className="text-gray-400 text-4xl">-</span>}
                      </HoverModal>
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
                  <td className="p-2 text-center">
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
                    {renderStatus(application.candidateDetails.status)}
                  </td>
                  <td className="p-2 text-center flex justify-center items-center">
                    <div className="flex gap-4 items-center">
                      <FolderArrowDownIcon
                        className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
                        onClick={() =>
                          handlePick(application.candidateDetails.candidateId)
                        }
                      />
                      {application.candidateDetails.status ===
                        "PRE_SCREEN_REQUESTED" && (
                        <img
                          src="/assets/qa.jpeg"
                          alt="PreScreen QA"
                          className="w-10 h-10 cursor-pointer hover:scale-110 transition-all duration-300"
                          onClick={() =>
                            handleQAButton(
                              application.candidateDetails.candidateId
                            )
                          }
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
      <div>{!hasAnyScores && <SectionForNoData tab={Tab.Overall} />}</div>
      <FilterModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApply={handleApplyFilter}
      />
    </div>
  );
};

export default OverallTab;
