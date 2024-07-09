import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bars3Icon, FolderArrowDownIcon } from "@heroicons/react/24/outline";
import { PATHS } from "@src/Shared/const.ts";
import { useNavigate } from "react-router-dom";
import {
  renderScore,
  statusOptions,
  formatStatusDisplay,
  getStatusStyles,
} from "./utils";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import {
  CandidateSummary,
  ResumeScores,
  setSelectedCandidateId,
  updateCandidateStatus,
} from "../Store/candidateSummarySlice";
import HoverModal from "@src/Components/Client/Common/Modal/FeedbackModal";
import FilterModal from "@src/Components/Client/Common/Modal/FilterModal";

const ResumeTab = ({ jobId }: { jobId: string }) => {
  const dispatch = useDispatch<B2BAppDispatch>();
  const jobApplications =
    useSelector(
      (state: B2BRootState) => state.candidateSummary.candidateSummaries
    ) || [];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedScores, setSelectedScores] = useState<number[]>([]);
  const [filteredData, setFilteredData] =
    useState<CandidateSummary[]>(jobApplications);
  const [currentScoreType, setCurrentScoreType] =
    useState<keyof ResumeScores>("relevanceToJD"); // Use keyof ResumeScores
  const navigate = useNavigate();

  const handleStatusChange = (candidateId: string, status: string) => {
    dispatch(updateCandidateStatus({ candidateId, status }));
  };

  useEffect(() => {
    //dispatch(fetchJobApplications(jobId));
  }, [dispatch, jobId]);

  useEffect(() => {
    setFilteredData(jobApplications); // Update filteredData when jobApplications change
  }, [jobApplications]);

  const handleSortClick = (
    scoreType: keyof ResumeScores,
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

  const handleApplyFilter = (filteredScores: number[]) => {
    // Map filtered scores back to full candidate objects using the current score type
    const newFilteredData: CandidateSummary[] = filteredScores
      .map((score) =>
        filteredData.find(
          (app) =>
            app?.evaluationScores.resumeScores[
              currentScoreType as keyof ResumeScores
            ] === score
        )
      )
      .filter((app): app is CandidateSummary => app !== undefined);
    setFilteredData(newFilteredData); // Update filteredData with filtered results
  };

  const handlePick = () => {
    const pdfPath = "/assets/resume/Resume_Payal_Fofadiya_2023.pdf";
    window.open(pdfPath, "_blank");
  };

  const checkCandidateDetails = (candidateId: string) => {
    if (jobApplications.length > 0) {
      navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
      dispatch(setSelectedCandidateId(candidateId));
      const selectedCandidateId = useSelector(
        (state: B2BRootState) => state.candidateSummary.selectedCandidateId
      );

      console.log(selectedCandidateId);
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
              Relevance to JD{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "relevanceToJD",
                    jobApplications.map(
                      (app) => app.evaluationScores.resumeScores.relevanceToJD
                    ),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Education{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "education",
                    jobApplications.map(
                      (app) => app.evaluationScores.resumeScores.education
                    ),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Work Experience{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "workExperience",
                    jobApplications.map(
                      (app) => app.evaluationScores.resumeScores.workExperience
                    ),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Certifications{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "certifications",
                    jobApplications.map(
                      (app) => app.evaluationScores.resumeScores.certifications
                    ),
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
                    jobApplications.map(
                      (app) => app.evaluationScores.resumeScores.overall
                    ),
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
                application.candidateDetails.status === "RESUME_REVIEWED" ||
                application.candidateDetails.status ===
                  "PRE_SCREEN_REQUESTED" ||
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
                        application.evaluationFeedbacks.resumeFeedback
                          .relevanceToJD
                      }
                    >
                      {renderScore(
                        application.evaluationScores.resumeScores.relevanceToJD
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center align-middle">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.resumeFeedback.education
                      }
                    >
                      {renderScore(
                        application.evaluationScores.resumeScores.education
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.resumeFeedback
                          .workExperience
                      }
                    >
                      {renderScore(
                        application.evaluationScores.resumeScores.workExperience
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center">
                  <div className="flex justify-center items-center">
                    <HoverModal
                      feedback={
                        application.evaluationFeedbacks.resumeFeedback
                          .certifications
                      }
                    >
                      {renderScore(
                        application.evaluationScores.resumeScores.certifications
                      ) ?? <span className="text-gray-400 text-4xl">-</span>}
                    </HoverModal>
                  </div>
                </td>
                <td className="p-2 text-center">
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
                      application.candidateDetails.status === "In Progress" ||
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
                <td className="p-2 text-center flex justify-center items-center">
                  <FolderArrowDownIcon
                    className="w-6 h-6 text-gray-400 cursor-pointer hover:text-primary-700"
                    onClick={handlePick}
                  />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      <FilterModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApply={handleApplyFilter}
        data={selectedScores} // Pass the selectedScores array instead of jobApplications
      />
    </div>
  );
};

export default ResumeTab;
