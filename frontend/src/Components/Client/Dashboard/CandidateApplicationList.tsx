import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary } from "../api/API";
import ResumeTab from "./ResumeTab";
import { B2BRootState } from "../b2bStore";
import OverallTab from "./OverallTab";
import PrescreeningTab from "./PrescreeningTab";
import CodingTab from "./CodingTab";
import { setCandidateSummaries } from "../Store/candidateSummarySlice";
import { useTabPermissions } from "./WhiteList/Permission";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import ShortlistedTab from "./CandidateApplicationListTabs/ShortlistedTab";
import RejectedTab from "./CandidateApplicationListTabs/RejectedTab";
import Spinner from "@src/Shared/Spinner/Spinner";
import { setAnalytics } from "../Store/jobSlice";

interface CandidateApplicationListProps {
  selectedIcon?: number;
  setSelectedIcon?: (iconId: number) => void;
}

const CandidateApplicationList: React.FC<
  CandidateApplicationListProps
> = ({}) => {
  const client_redux = useSelector((state: B2BRootState) => state.client);
  const job_id = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );
  const statistics = useSelector(
    (state: B2BRootState) => state.candidateSummary.statistics
  );
  const dispatch = useDispatch();
  const { canViewResume, canViewPrescreen, canViewCoding, canViewOverall } =
    useTabPermissions();

  const initialTab = canViewOverall ? "Overall" : "Resume";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);

  const tabs = [
    { label: "Overall", value: "Overall", canView: canViewOverall },
    { label: "Resume", value: "Resume", canView: canViewResume },
    { label: "Prescreening", value: "Prescreening", canView: canViewPrescreen },
    { label: "Coding", value: "Coding", canView: canViewCoding },
    { label: "Shortlisted", value: "Shortlisted", canView: canViewResume },
    { label: "Rejected", value: "Rejected", canView: canViewResume },
  ];

  const filteredTabs = tabs.filter((tab) => tab.canView);

  const refreshScores = async () => {
    try {
      setLoading(true);
      const summaries = await fetchCandidateSummary(job_id);
      setLoading(false);
      console.log("Scores fetched successfully:", summaries);
      dispatch(setCandidateSummaries(summaries));
      dispatch(setAnalytics({ jobId: job_id, statistics: statistics }));
      console.log("Applied:" + statistics.applied);
      console.log("Reviewed:" + statistics.resumeReviewed);
      console.log("Rejected:" + statistics.rejected);
      console.log("Shortlisted:" + statistics.shortListed);
      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
        "relevanceToJD",
        "No Condition",
        "",
        "",
        "ascending"
      );
      console.log(client_redux);
    } catch (error) {
      setLoading(false);
      console.error("Error generating scores:", error);
    }
  };

  // const handleGenerateResumeScores = async () => {
  //   try {
  //     const response = await generateResumeScores(job_id);
  //     console.log("Scores generated successfully:", response);
  //   } catch (error) {
  //     console.error("Error generating scores:", error);
  //   }
  // };

  // const handleGeneratePrescreenScores = async () => {
  //   try {
  //     const response = await generatePreScreenScores(job_id);
  //     console.log("Scores generated successfully:", response);
  //   } catch (error) {
  //     console.error("Error generating scores:", error);
  //   }
  // };

  // const handleGenerateCodingScores = async () => {
  //   try {
  //     const response = await generateCodingScores(job_id);
  //     console.log("Scores generated successfully:", response);
  //   } catch (error) {
  //     console.error("Error generating scores:", error);
  //   }
  // };

  // const navigateToCandidatePage = () => {
  //   navigate(PATHS.INDIVIDUAL_CANDIDATE_PAGE);
  // };
  return (
    <>
      {loading ? (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
          <Spinner height={28} width={28} />
        </div>
      ) : (
        <div>
          <div className="bg-white-50 rounded-md p-4 m-2">
            <div className="flex space-x-8 mb-4">
              {filteredTabs.map((tab) => (
                <div
                  key={tab.value}
                  className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
                    activeTab === tab.value
                      ? "text-primary-700"
                      : "hover:text-primary-700"
                  }`}
                  onClick={() => setActiveTab(tab.value)}
                >
                  <span>{tab.label}</span>
                  {activeTab === tab.value && tab.value === "Prescreening" && (
                    <span className="absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 w-[118%] bg-primary-700"></span>
                  )}
                  {activeTab === tab.value && tab.value !== "Prescreening" && (
                    <span className="absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 w-[125%] bg-primary-700"></span>
                  )}
                </div>
              ))}
            </div>

            {/* Search and Filters */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex space-x-4">
                {/* <div className="relative">
              <input
                type="text"
                placeholder="Search Application"
                className="pl-2 pr-4 py-2 border rounded-md outline-none"
              />
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2" />
            </div> */}
                {/* <select className="border rounded-md px-4 py-2 outline-none">
              <option>All Job Titles</option>
              <option>Software Engineer</option>
              <option>Data Analyst</option>
              <option>UX Designer</option>
            </select> */}
              </div>

              <div className="space-x-2">
                {/* {activeTab === "Resume" && (
              <button
                onClick={handleGenerateResumeScores}
                className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
              >
                Generate Scores
              </button>
            )}
            {activeTab === "Prescreening" && (
              <button
                onClick={handleGeneratePrescreenScores}
                className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
              >
                Generate Scores
              </button>
            )}
            {activeTab === "Coding" && (
              <button
                onClick={handleGenerateCodingScores}
                className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
              >
                Generate Scores
              </button>
            )} */}
                <button
                  onClick={refreshScores}
                  className="p-2 bg-primary-700 rounded-md text-white-50 hover:bg-primary-500 transition-all duration-300"
                >
                  Refresh
                </button>
              </div>
            </div>

            {canViewOverall && activeTab === "Overall" && <OverallTab />}
            {canViewResume && activeTab === "Resume" && (
              <ResumeTab jobId={job_id} />
            )}
            {canViewPrescreen && activeTab === "Prescreening" && (
              <PrescreeningTab />
            )}
            {canViewCoding && activeTab === "Coding" && <CodingTab />}
            {activeTab === "Shortlisted" && <ShortlistedTab jobId={job_id} />}
            {activeTab === "Rejected" && <RejectedTab jobId={job_id} />}
          </div>
        </div>
      )}
    </>
  );
};

export default CandidateApplicationList;
