import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary, getJobDetailsApi } from "../../api/API";
import {
  setCandidateSummaries,
  updateCandidateSummaries,
} from "../../Store/candidateSummarySlice";
import Spinner from "@src/Shared/Spinner/Spinner";
import CompanyLogoSection from "../../Common/CompanyLogoSection/CompanyLogoSection";
import { setJobDetails, setJobId } from "../../Store/jobSlice";
import { GOD_MODE_CLIENT_ID, IconEnum } from "../../Dashboard/const";
import { useLocalStorageHook } from "../../Dashboard/localStorageHook";
import { useTabPermissions } from "../../Dashboard/WhiteList/Permission";
import { filterAndSortCandidates } from "../../Dashboard/FilterSort/FilterAndSort";
import { getCandidateStatus } from "../../Common/Utils";
import { CANDIDATE_STATUS, TabsEnum } from "../../Common/Enums";
import { getQueryParameter } from "@src/Shared/Utils";
import { useNavigate } from "react-router-dom";
import { B2BRootState } from "../../b2bStore";
import CandidateSummaryCard from "./CandidateSummaryCard";

interface CandidateApplicationListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const RedesignedCandidateApplicationList: React.FC<
  CandidateApplicationListProps
> = ({ setSelectedIcon }) => {
  const client_redux = useSelector((state: B2BRootState) => state.client);
  let job_id = useSelector((state: B2BRootState) => state.job.selectedJobId);
  console.log("JOB ID=", job_id);

  const job = useSelector((state: B2BRootState) =>
    state.job.jobDetails.find((jobSummary) => jobSummary.jobId === job_id)
  );

  const candidateSummaries = useSelector(
    (state: B2BRootState) => state.candidateSummary.candidateSummaries
  );

  const { getLocalStorageAndDispatch } = useLocalStorageHook();

  useEffect(() => {
    setSelectedIcon(IconEnum.ICON2);
    refreshScores();

    const intervalId = setInterval(() => {
      updateScores();
    }, 20000);

    return () => clearInterval(intervalId);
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
      getLocalStorageAndDispatch("jobID", dispatch, setJobId);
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
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const setActiveTab = (activeTab: string) => {
    navigate(`/candidates-summary?activeTab=${activeTab}&jobId=${job_id}`);
  };
  const activeTab = getQueryParameter("activeTab")
    ? getQueryParameter("activeTab")
    : initialTab;

  const tabs = [
    { label: "Overall", value: "Overall", canView: canViewOverall },
    { label: "Resume", value: "Resume", canView: canViewResume },
    { label: "Prescreening", value: "Prescreening", canView: canViewPrescreen },
    { label: "Coding", value: "Coding", canView: canViewCoding },
    { label: "Shortlisted", value: "Shortlisted", canView: canViewResume },
    { label: "Rejected", value: "Rejected", canView: canViewResume },
  ];

  const filteredTabs = tabs.filter((tab) => tab.canView);

  const updateScores = async () => {
    try {
      if (job_id) {
        const summaries = await fetchCandidateSummary(job_id);
        dispatch(updateCandidateSummaries(summaries));
      }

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
  };

  const refreshScores = async () => {
    try {
      if (job_id) {
        setLoading(true);
        const summaries = await fetchCandidateSummary(job_id);
        setLoading(false);
        dispatch(setCandidateSummaries(summaries));
      }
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
            {canViewOverall && activeTab === TabsEnum.Overall && (
              <div>
                {candidateSummaries.map((candidateSummary) => (
                  <CandidateSummaryCard
                    activeTab={activeTab}
                    jobId={job_id}
                    TotalScore={
                      candidateSummary.evaluationScores.overallScore
                        ? candidateSummary.evaluationScores.overallScore
                        : null
                    }
                    candidateSummary={candidateSummary}
                  />
                ))}
              </div>
            )}
            {canViewResume && activeTab === TabsEnum.Resume && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {(status === CANDIDATE_STATUS.RESUME_REVIEWED ||
                        status === CANDIDATE_STATUS.PRE_SCREEN_REQUESTED) && (
                        <CandidateSummaryCard
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.resumeScores
                              .overall
                              ? candidateSummary.evaluationScores.resumeScores
                                  .overall
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {canViewPrescreen && activeTab === TabsEnum.Prescreening && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {(status === CANDIDATE_STATUS.PRE_SCREEN_COMPLETED ||
                        status ===
                          CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED) && (
                        <CandidateSummaryCard
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.preScreeningScores
                              ?.overall
                              ? candidateSummary.evaluationScores
                                  .preScreeningScores?.overall
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {canViewCoding && activeTab === TabsEnum.Coding && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {status ===
                        CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED && (
                        <CandidateSummaryCard
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.preScreeningScores
                              ?.overall
                              ? candidateSummary.evaluationScores
                                  .preScreeningScores?.overall
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {activeTab === TabsEnum.Shortlisted && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {status === CANDIDATE_STATUS.SHORTLISTED && (
                        <CandidateSummaryCard
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.overallScore
                              ? candidateSummary.evaluationScores.overallScore
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {activeTab === TabsEnum.Rejected && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {status === CANDIDATE_STATUS.REJECTED && (
                        <CandidateSummaryCard
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.overallScore
                              ? candidateSummary.evaluationScores.overallScore
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default RedesignedCandidateApplicationList;
