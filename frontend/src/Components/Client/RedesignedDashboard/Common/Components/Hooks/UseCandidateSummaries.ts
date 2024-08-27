import { postJobApplicationSummary } from '@src/Components/Client/api/API';
import { CandidateApplicationTabs, FilterColumns, FilterOperator } from '@src/Components/Client/Common/Enums';
import { filterConditions, setCandidateSummaries } from '@src/Components/Client/Store/candidateSummarySlice';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

export const getStatusesForTab = (activeTab: string) => {
  switch (activeTab) {
    case CandidateApplicationTabs.OVERALL:
      return [
        "RESUME_REVIEWED",
        "PRE_SCREEN_REQUESTED",
        "PRE_SCREEN_COMPLETED",
        "CODING_INTERVIEW_REQUESTED",
        "CODING_INTERVIEW_COMPLETED",
        "SHORTLISTED",
        "REJECTED",
      ];
    case CandidateApplicationTabs.RESUME:
      return ["RESUME_REVIEWED", "PRE_SCREEN_REQUESTED"];
    case CandidateApplicationTabs.PRESCREENING:
      return ["PRE_SCREEN_COMPLETED", "CODING_INTERVIEW_REQUESTED"];
    case CandidateApplicationTabs.CODING:
      return ["CODING_INTERVIEW_COMPLETED"];
    case CandidateApplicationTabs.SHORTLISTED:
      return ["SHORTLISTED"];
    case CandidateApplicationTabs.REJECTED:
      return ["REJECTED"];
    default:
      return [];
  }
};

const buildRequestData = (
    activeTab: string,
    filterConditions: filterConditions,
    condition?: string,
    conditionValue?: string,
    conditionValue2?: string,
    sortOrder?: string
  ) => {
    const statuses = getStatusesForTab(activeTab);
    let filterOperator = "";
    if (condition) {

        filterOperator = Object.keys(FilterOperator).find(
            (key) =>
                FilterOperator[key as keyof typeof FilterOperator] === condition
        ) || "";
    } else {
        filterOperator = Object.keys(FilterOperator).find(
            (key) =>
                FilterOperator[key as keyof typeof FilterOperator] === filterConditions.condition
        ) || "";
    }
  
    const requestData = {
      statuses,
      filterConditions:
        filterConditions.condition !== "No Condition"
          ? [
              {
                filterColumn: filterConditions.scoreType as FilterColumns,
                filterOperator: filterOperator,
                firstValue: conditionValue || filterConditions.conditionValue,
                secondValue: conditionValue2 || filterConditions.conditionValue2,
              },
            ]
          : [],
      sortColumn: filterConditions.sortColumn as FilterColumns,
      sortOrder: sortOrder || filterConditions.sortOrder,
    };
  
    return requestData;
  };

// Hook to fetch job application summaries
const useCandidateSummaries = (activeTab: string, job_id: string, filterConditions: filterConditions, setLoading: (isLoading: boolean) => void) => {
  const dispatch = useDispatch();

  const fetchJobApplicationSummaries = async () => {
    try {
      if (job_id) {
        setLoading(true);
        const requestData = buildRequestData(activeTab, filterConditions)

        const response = await postJobApplicationSummary(job_id, requestData);
        dispatch(setCandidateSummaries(response.summary));
        setLoading(false);
      }
    } catch (error) {
        setLoading(false);
      console.error("Error fetching job application summaries:", error);
    }
  };

  useEffect(() => {
    fetchJobApplicationSummaries();
  }, [activeTab]);

  return {
    fetchJobApplicationSummaries,
    buildRequestData
  };
};

export default useCandidateSummaries;
