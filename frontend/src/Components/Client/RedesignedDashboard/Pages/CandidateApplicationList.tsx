import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary, getJobDetailsApi } from "../../api/API";
import {
  setCandidateSummaries,
  setTab,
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
import { CANDIDATE_STATUS, CandidateApplicationTabs } from "../../Common/Enums";
import { getQueryParameter } from "@src/Shared/Utils";
import { useNavigate } from "react-router-dom";
import { B2BRootState } from "../../b2bStore";
import CandidateSummaryCard from "./CandidateSummaryCard";
import Button from "@src/Shared/Button/Button";
import { FunnelIcon } from "@heroicons/react/24/outline";
import FilterModal from "@src/Components/Client/Common/Modal/FilterModal";

interface CandidateApplicationListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const CandidateApplicationList: React.FC<CandidateApplicationListProps> = ({
  setSelectedIcon,
}) => {
  const [filterOpen, setFilterOpen] = useState(false);
  const jobApplications = useSelector(
    (state: B2BRootState) => state.candidateSummary.candidateSummaries
  );
  const currentTab = useSelector(
    (state: B2BRootState) => state.candidateSummary.tab
  );

  const filterConditions = useSelector(
    (state: B2BRootState) => state.candidateSummary.filterConditions
  );
  let job_id = useSelector((state: B2BRootState) => state.job.selectedJobId);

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
  }, [job_id]);

  const updateScores = async () => {
    try {
      if (job_id) {
        const summaries = await fetchCandidateSummary(job_id);
        dispatch(updateCandidateSummaries(summaries));
      }

      filterAndSortCandidates(
        dispatch,
        jobApplications,
        filterConditions.scoreType,
        filterConditions.condition,
        filterConditions.conditionValue,
        filterConditions.conditionValue2,
        filterConditions.sortOrder
      );
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  useEffect(() => {
    const intervalId = setInterval(() => {
      updateScores();
    }, 20000);

    return () => clearInterval(intervalId);
  }, [updateScores]);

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

  const initialTab = canViewOverall
    ? CandidateApplicationTabs.Overall
    : CandidateApplicationTabs.Resume;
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

  const refreshScores = async () => {
    try {
      if (job_id) {
        setLoading(true);
        const summaries = await fetchCandidateSummary(job_id);
        setLoading(false);
        dispatch(setCandidateSummaries(summaries));
      }
    } catch (error) {
      setLoading(false);
      console.error("Error generating scores:", error);
    }
  };

  const handleApplyFilter = () => {
    filterAndSortCandidates(
      dispatch,
      jobApplications,
      filterConditions.scoreType,
      filterConditions.condition,
      filterConditions.conditionValue,
      filterConditions.conditionValue2,
      filterConditions.sortOrder
    );
    setFilterOpen(false);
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
                      currentTab === tab.value
                        ? "text-primary-700"
                        : "hover:text-primary-700"
                    }`}
                    onClick={() => {
                      dispatch(
                        setTab({ tab: tab.value as CandidateApplicationTabs })
                      );
                      setActiveTab(tab.value);
                    }}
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
            <div className="py-3">
              <Button
                StartIcon={FunnelIcon}
                onClick={() => setFilterOpen(true)}
              />
            </div>
            {canViewOverall &&
              activeTab === CandidateApplicationTabs.Overall && (
                <div>
                  {candidateSummaries.map((candidateSummary) => (
                    <>
                      {candidateSummary.isVisible && (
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
                    </>
                  ))}
                </div>
              )}
            {canViewResume && activeTab === CandidateApplicationTabs.Resume && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {(status === CANDIDATE_STATUS.RESUME_REVIEWED ||
                        status === CANDIDATE_STATUS.PRE_SCREEN_REQUESTED) &&
                        candidateSummary.isVisible && (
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
            {canViewPrescreen &&
              activeTab === CandidateApplicationTabs.Prescreening && (
                <div>
                  {candidateSummaries.map((candidateSummary) => {
                    const status = getCandidateStatus(
                      candidateSummary.candidateDetails.status
                    );
                    return (
                      <div>
                        {(status === CANDIDATE_STATUS.PRE_SCREEN_COMPLETED ||
                          status ===
                            CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED) &&
                          candidateSummary.isVisible && (
                            <CandidateSummaryCard
                              activeTab={activeTab}
                              jobId={job_id}
                              TotalScore={
                                candidateSummary.evaluationScores
                                  .preScreeningScores?.overall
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
            {canViewCoding && activeTab === CandidateApplicationTabs.Coding && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {status === CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED &&
                        candidateSummary.isVisible && (
                          <CandidateSummaryCard
                            activeTab={activeTab}
                            jobId={job_id}
                            TotalScore={
                              candidateSummary.evaluationScores
                                .preScreeningScores?.overall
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
            {activeTab === CandidateApplicationTabs.Shortlisted && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {status === CANDIDATE_STATUS.SHORTLISTED &&
                        candidateSummary.isVisible && (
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
            {activeTab === CandidateApplicationTabs.Rejected && (
              <div>
                {candidateSummaries.map((candidateSummary) => {
                  const status = getCandidateStatus(
                    candidateSummary.candidateDetails.status
                  );
                  return (
                    <div>
                      {status === CANDIDATE_STATUS.REJECTED &&
                        candidateSummary.isVisible && (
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
            <FilterModal
              open={filterOpen}
              onClose={() => setFilterOpen(false)}
              onApply={handleApplyFilter}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default CandidateApplicationList;
