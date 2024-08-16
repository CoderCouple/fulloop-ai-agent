import React, { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary, getJobDetailsApi } from "../../api/API";
import {
  setCandidateSummaries,
  setTab,
  updateCandidateSummaries,
} from "../../Store/candidateSummarySlice";
import Spinner from "@src/Shared/Spinner/Spinner";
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
import JobTitleSection from "../../Common/DashboardComponents/JobTitleSection";
import SectionForNoData from "../../Common/SectionForNoData/SectionForNoData";
import Button from "@src/Shared/Button/Button";
import { FunnelIcon } from "@heroicons/react/24/outline";
import FilterModal from "@src/Components/Client/Common/Modal/FilterModal";
import CandidateSummaryCard from "../Common/Components/CandidateSummaryCard";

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
    ? CandidateApplicationTabs.OVERALL
    : CandidateApplicationTabs.RESUME;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const setActiveTab = (activeTab: string) => {
    navigate(`/candidates-summary?activeTab=${activeTab}&jobId=${job_id}`);
  };
  const activeTab = getQueryParameter("activeTab")
    ? getQueryParameter("activeTab")
    : initialTab;

  const tabs = [
    {
      label: "Overall",
      value: CandidateApplicationTabs.OVERALL,
      canView: canViewOverall,
    },
    {
      label: "Resume",
      value: CandidateApplicationTabs.RESUME,
      canView: canViewResume,
    },
    {
      label: "Prescreening",
      value: CandidateApplicationTabs.PRESCREENING,
      canView: canViewPrescreen,
    },
    {
      label: "Coding",
      value: CandidateApplicationTabs.CODING,
      canView: canViewCoding,
    },
    {
      label: "Shortlisted",
      value: CandidateApplicationTabs.SHORTLISTED,
      canView: canViewResume,
    },
    {
      label: "Rejected",
      value: CandidateApplicationTabs.REJECTED,
      canView: canViewResume,
    },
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

  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollToTop = () => {
      if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: "auto" });
      }
    };

    setTimeout(scrollToTop, 0);
  }, [activeTab]);

  const handleApplyFilter = (
    condition: string,
    conditionValue: string,
    conditionValue2: string,
    sortOrder: string
  ) => {
    filterAndSortCandidates(
      dispatch,
      jobApplications,
      filterConditions.scoreType,
      condition,
      conditionValue,
      conditionValue2,
      sortOrder
    );
    setFilterOpen(false);
  };

  const shouldShowContent = (tab: string) => {
    return candidateSummaries.some((candidateSummary) => {
      const status = getCandidateStatus(
        candidateSummary.candidateDetails.status
      );
      switch (tab) {
        case CandidateApplicationTabs.OVERALL:
          return candidateSummaries.length > 0;
        case CandidateApplicationTabs.RESUME:
          return (
            (status === CANDIDATE_STATUS.RESUME_REVIEWED ||
              status === CANDIDATE_STATUS.PRE_SCREEN_REQUESTED) &&
            candidateSummary.evaluationScores.resumeScores.overall
          );
        case CandidateApplicationTabs.PRESCREENING:
          return (
            (status === CANDIDATE_STATUS.PRE_SCREEN_COMPLETED ||
              status === CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED) &&
            candidateSummary.evaluationScores.preScreeningScores?.overall
          );
        case CandidateApplicationTabs.CODING:
          return status === CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED;
        case CandidateApplicationTabs.SHORTLISTED:
          return status === CANDIDATE_STATUS.SHORTLISTED;
        case CandidateApplicationTabs.REJECTED:
          return status === CANDIDATE_STATUS.REJECTED;
        default:
          return false;
      }
    });
  };

  const shouldDisplay = shouldShowContent(activeTab || initialTab);

  return (
    <>
      {loading ? (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
          <Spinner height={28} width={28} />
        </div>
      ) : (
        <div ref={topRef}>
          <div className="bg-white-50 rounded-md p-4 m-2">
            <JobTitleSection job={job} isGodModeOn={isGodModeOn} />
            <div className="flex justify-between sticky top-[49.5px] z-20 bg-white-50 pl-2.5 ml-0.5">
              <div className="flex space-x-8 mb-4">
                {filteredTabs.map((tab) => (
                  <div
                    key={tab.value}
                    className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
                      activeTab === tab.value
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
            {shouldDisplay && (
              <div className="py-3 pl-2.5">
                <Button
                  StartIcon={FunnelIcon}
                  onClick={() => setFilterOpen(true)}
                />
              </div>
            )}
            {canViewOverall &&
              activeTab === CandidateApplicationTabs.OVERALL && (
                <div>
                  {candidateSummaries.length > 0 ? (
                    candidateSummaries.map((candidateSummary) => (
                      <CandidateSummaryCard
                        key={candidateSummary.candidateDetails.candidateId}
                        activeTab={activeTab}
                        jobId={job_id}
                        TotalScore={
                          candidateSummary.evaluationScores.overallScore
                            ? candidateSummary.evaluationScores.overallScore
                            : null
                        }
                        candidateSummary={candidateSummary}
                      />
                    ))
                  ) : (
                    <SectionForNoData tab={CandidateApplicationTabs.OVERALL} />
                  )}
                </div>
              )}

            {canViewResume && activeTab === CandidateApplicationTabs.RESUME && (
              <div>
                {shouldDisplay ? (
                  candidateSummaries.map((candidateSummary) => {
                    const status = getCandidateStatus(
                      candidateSummary.candidateDetails.status
                    );
                    if (
                      status === CANDIDATE_STATUS.RESUME_REVIEWED ||
                      status === CANDIDATE_STATUS.PRE_SCREEN_REQUESTED
                    ) {
                      return (
                        <CandidateSummaryCard
                          key={candidateSummary.candidateDetails.candidateId}
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.resumeScores
                              ?.overall
                              ? candidateSummary.evaluationScores.resumeScores
                                  ?.overall
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      );
                    }
                    return null;
                  })
                ) : (
                  <SectionForNoData tab={CandidateApplicationTabs.RESUME} />
                )}
              </div>
            )}
            {canViewPrescreen &&
              activeTab === CandidateApplicationTabs.PRESCREENING && (
                <div>
                  {shouldDisplay ? (
                    candidateSummaries.map((candidateSummary) => {
                      const status = getCandidateStatus(
                        candidateSummary.candidateDetails.status
                      );
                      if (
                        status === CANDIDATE_STATUS.PRE_SCREEN_COMPLETED ||
                        status === CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED
                      ) {
                        return (
                          <CandidateSummaryCard
                            key={candidateSummary.candidateDetails.candidateId}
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
                        );
                      }
                      return null;
                    })
                  ) : (
                    <SectionForNoData tab={CandidateApplicationTabs.PRESCREENING} />
                  )}
                </div>
              )}

            {activeTab === CandidateApplicationTabs.CODING && (
              <div>
                {shouldDisplay ? (
                  candidateSummaries.map((candidateSummary) => {
                    const status = getCandidateStatus(
                      candidateSummary.candidateDetails.status
                    );
                    if (
                      status === CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED
                    ) {
                      return (
                        <CandidateSummaryCard
                          key={candidateSummary.candidateDetails.candidateId}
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
                      );
                    }
                    return null;
                  })
                ) : (
                  <SectionForNoData tab={CandidateApplicationTabs.CODING} />
                )}
              </div>
            )}

            {activeTab === CandidateApplicationTabs.SHORTLISTED && (
              <div>
                {shouldDisplay ? (
                  candidateSummaries.map((candidateSummary) => {
                    const status = getCandidateStatus(
                      candidateSummary.candidateDetails.status
                    );
                    if (status === CANDIDATE_STATUS.SHORTLISTED) {
                      return (
                        <CandidateSummaryCard
                          key={candidateSummary.candidateDetails.candidateId}
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.overallScore
                              ? candidateSummary.evaluationScores.overallScore
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      );
                    }
                    return null;
                  })
                ) : (
                  <SectionForNoData tab={CandidateApplicationTabs.SHORTLISTED} />
                )}
              </div>
            )}

            {activeTab === CandidateApplicationTabs.REJECTED && (
              <div>
                {shouldDisplay ? (
                  candidateSummaries.map((candidateSummary) => {
                    const status = getCandidateStatus(
                      candidateSummary.candidateDetails.status
                    );
                    if (status === CANDIDATE_STATUS.REJECTED) {
                      return (
                        <CandidateSummaryCard
                          key={candidateSummary.candidateDetails.candidateId}
                          activeTab={activeTab}
                          jobId={job_id}
                          TotalScore={
                            candidateSummary.evaluationScores.overallScore
                              ? candidateSummary.evaluationScores.overallScore
                              : null
                          }
                          candidateSummary={candidateSummary}
                        />
                      );
                    }
                    return null;
                  })
                ) : (
                  <SectionForNoData tab={CandidateApplicationTabs.REJECTED} />
                )}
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
