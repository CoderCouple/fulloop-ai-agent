import { useEffect, useState } from "react";
import { Bars3Icon, FolderArrowDownIcon } from "@heroicons/react/24/outline";
import { PATHS } from "@src/Shared/const.ts";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { B2BAppDispatch, B2BRootState } from "../b2bStore";
import {
  CandidateSummary,
  setSelectedCandidateId,
} from "../Store/candidateSummarySlice";
import HoverModal from "@src/Components/Client/Common/Modal/FeedbackModal";
import { renderScore, renderStatus } from "./utils";
import axios from "axios";
import { BACKEND_API_BASE_URL } from "../api/API";

export interface OverallScores {
  resumeOverall: number | null;
  preScreenOverall: number | null;
  codingOverall: number | null;
  overallScore: number | null;
}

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
  const [filteredData, setFilteredData] =
    useState<CandidateSummary[]>(jobApplications);
  // @ts-ignore

  const [currentScoreType, setCurrentScoreType] =
    useState<keyof OverallScores>("resumeOverall");
  const navigate = useNavigate();
  const dispatch = useDispatch<B2BAppDispatch>();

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

  useEffect(() => {
    setFilteredData(jobApplications); // Update filteredData when jobApplications change
  }, [jobApplications]);

  const handleSortClick = (
    scoreType: keyof OverallScores,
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
  //     .map((score) => {
  //       switch (currentScoreType) {
  //         case "resumeOverall":
  //           return filteredData.find(
  //             (app) => app.evaluationScores.resumeScores.overall === score
  //           );
  //         case "preScreenOverall":
  //           return filteredData.find(
  //             (app) =>
  //               app.evaluationScores.preScreeningScores?.overall === score
  //           );
  //         case "codingOverall":
  //           return filteredData.find(
  //             (app) => app.evaluationScores.codingScores?.overall === score
  //           );
  //         case "overallScore":
  //           return filteredData.find(
  //             (app) => app.evaluationScores.overallScore === score
  //           );
  //       }
  //     })
  //     .filter((app): app is CandidateSummary => app !== undefined);
  //   setFilteredData(newFilteredData); // Update filteredData with filtered results
  // };

  const getOverallScores = (key: keyof OverallScores) => {
    return jobApplications
      .map((app) => {
        switch (key) {
          case "resumeOverall":
            return app.evaluationScores.resumeScores.overall;
          case "preScreenOverall":
            return app.evaluationScores.preScreeningScores?.overall;
          case "codingOverall":
            return app.evaluationScores.codingScores?.overall;
          case "overallScore":
            return app.evaluationScores.overallScore;
        }
      })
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
            {/* <th className="p-2 text-center">Job Title</th> */}
            <th className="p-2 text-center relative">
              Resume{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "resumeOverall",
                    getOverallScores("resumeOverall"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Pre Screen{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "preScreenOverall",
                    getOverallScores("preScreenOverall"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Interview{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "codingOverall",
                    getOverallScores("codingOverall"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="p-2 text-center relative">
              Overall{" "}
              <Bars3Icon
                className="w-4 h-4 cursor-pointer hover:text-primary-500 transition-all duration-300 absolute 2xl:left-0 -top-1 left-10 2xl:top-3"
                onClick={() =>
                  handleSortClick(
                    "overallScore",
                    getOverallScores("overallScore"),
                    jobApplications
                  )
                }
              />
            </th>
            <th className="py-2">Status</th>
            <th className="p-2 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((application) => (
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
                      application.evaluationScores.codingScores?.overall ?? null
                    ) ?? <span className="text-gray-400 text-4xl">-</span>}
                  </HoverModal>
                </div>
              </td>
              <td className="p-2 text-center">
                <div className="flex justify-center items-center">
                  <HoverModal
                    feedback={application.evaluationFeedbacks.overallFeedback}
                  >
                    {renderScore(application.evaluationScores.overallScore) ?? (
                      <span className="text-gray-400 text-4xl">-</span>
                    )}
                  </HoverModal>
                </div>
              </td>
              <td className="p-2 text-center">
                {renderStatus(application.candidateDetails.status)}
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

export default OverallTab;
