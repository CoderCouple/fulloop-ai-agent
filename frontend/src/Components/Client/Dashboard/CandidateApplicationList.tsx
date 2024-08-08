import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary, getJobDetailsApi } from "../api/API";
import ResumeTab from "./ResumeTab";
import { B2BRootState } from "../b2bStore";
import OverallTab from "./OverallTab";
import PrescreeningTab from "./PrescreeningTab";
import CodingTab from "./CodingTab";
import { setCandidateSummaries, updateCandidateSummaries } from "../Store/candidateSummarySlice";
import { useTabPermissions } from "./WhiteList/Permission";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import ShortlistedTab from "./CandidateApplicationListTabs/ShortlistedTab";
import RejectedTab from "./CandidateApplicationListTabs/RejectedTab";
import Spinner from "@src/Shared/Spinner/Spinner";

import CompanyLogoSection from "../Common/CompanyLogoSection/CompanyLogoSection";
import { setJobDetails, setJobId } from "../Store/jobSlice";
import { GOD_MODE_CLIENT_ID, IconEnum } from "./const";
import { useLocalStorageHook } from "./localStorageHook";

interface CandidateApplicationListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const CandidateApplicationList: React.FC<
  CandidateApplicationListProps
> = ({setSelectedIcon}) => {
  const client_redux = useSelector((state: B2BRootState) => state.client);
  let job_id = useSelector(
    (state: B2BRootState) => state.job.selectedJobId
  );
  const job = useSelector((state: B2BRootState) =>
    state.job.jobDetails.find((jobSummary) => jobSummary.jobId === job_id)
  );

  const { getLocalStorageAndDispatch } = useLocalStorageHook();
  
  useEffect(() => {
    setSelectedIcon(IconEnum.ICON2)

    refreshScores()

    const intervalId = setInterval(() => {
      updateScores();
    }, 20000);

    return () => clearInterval(intervalId)
  }, [job_id]);

  let selectedClientId = useSelector(
    (state: B2BRootState) => state.client.client_id
  );

  useEffect(() => {
    selectedClientId = isGodModeOn ? GOD_MODE_CLIENT_ID : selectedClientId;
    fetchJobDetails(selectedClientId);
    dispatch(setJobId(job_id));
  }, []);

  const fetchJobDetails = async (clientId: string) => {
    try {
      const response = await getJobDetailsApi(clientId);
      dispatch(setJobDetails(response.jobs));
      dispatch(setJobId(job_id));
      getLocalStorageAndDispatch("jobID", dispatch, setJobId)
    } catch (error) {
      console.error("Error fetching job details", error);
    }
  };

  const dispatch = useDispatch();
  const {
    canViewResume,
    canViewPrescreen,
    canViewCoding,
    canViewOverall,
    isGodModeOn,
  } = useTabPermissions();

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

  const updateScores = async() => {
    try {
      const summaries = await fetchCandidateSummary(job_id);
      dispatch(updateCandidateSummaries(summaries));

      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
        "relevanceToJD",
        "No Condition",
        "",
        "",
        "ascending"
      );
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  }

  const refreshScores = async () => {
    try {
      setLoading(true);
      const summaries = await fetchCandidateSummary(job_id);
      setLoading(false);
      dispatch(setCandidateSummaries(summaries));

      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
        "relevanceToJD",
        "No Condition",
        "",
        "",
        "ascending"
      );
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
            <div className="flex items-center mb-5">
              <div>
                <CompanyLogoSection isGodModeOn={isGodModeOn} />
              </div>
              <div className=" font-bold text-black-950 text-2xl mt-1 mb-2">
                <span className="px-2 py-0.5 bg-gradient-to-r from-black-950 via-black-950 to-black-950 text-transparent bg-clip-text">
                  {job?.title}
                </span>
              </div>
            </div>
            <div className="flex justify-between">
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
                    {activeTab === tab.value &&
                      tab.value === "Prescreening" && (
                        <span className="absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 w-[118%] bg-primary-700"></span>
                      )}
                    {activeTab === tab.value &&
                      tab.value !== "Prescreening" && (
                        <span className="absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 w-[125%] bg-primary-700"></span>
                      )}
                  </div>
                ))}
              </div>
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
