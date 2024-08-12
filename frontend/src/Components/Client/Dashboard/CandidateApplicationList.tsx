import React, { useEffect, useRef, useState } from "react";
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

import { setJobDetails, setJobId } from "../Store/jobSlice";
import { GOD_MODE_CLIENT_ID, IconEnum } from "./const";
import { useLocalStorageHook } from "./localStorageHook";
import JobTitleSection from "../Common/DashboardComponents/JobTitleSection";
import ActiveTabs from "../Common/DashboardComponents/ActiveTabs";
import { TabsEnum } from "../Common/DashboardComponents/const";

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

  const initialTab = canViewOverall ? TabsEnum.Overall : TabsEnum.Resume;
  const [activeTab, setActiveTab] = useState<TabsEnum>(initialTab);
  const [loading, setLoading] = useState(false);

  const tabs = [
    { label: TabsEnum.Overall, value: TabsEnum.Overall, canView: canViewOverall },
    { label: TabsEnum.Resume, value: TabsEnum.Resume, canView: canViewResume },
    { label: TabsEnum.Prescreening, value: TabsEnum.Prescreening, canView: canViewPrescreen },
    { label: TabsEnum.Coding, value: TabsEnum.Coding, canView: canViewCoding },
    { label: TabsEnum.Shortlisted, value: TabsEnum.Shortlisted, canView: canViewResume },
    { label: TabsEnum.Rejected, value: TabsEnum.Rejected, canView: canViewResume },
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

  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollToTop = () => {
      if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: "auto" });
      }
    };
  
    setTimeout(scrollToTop, 0); 
  }, [activeTab]);
  

  return (
    <>
      {loading ? (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
          <Spinner height={28} width={28} />
        </div>
      ) : (
        <div ref={topRef}>
          <div className="bg-white-50 rounded-md p-4 m-2">
            <JobTitleSection job={job} isGodModeOn={isGodModeOn}/>
            
            <ActiveTabs activeTab={activeTab} setActiveTab={setActiveTab} tabs={filteredTabs} />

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
