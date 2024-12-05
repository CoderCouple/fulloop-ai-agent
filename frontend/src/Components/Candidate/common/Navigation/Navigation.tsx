import { useNavigate } from "react-router-dom";
import { getQueryParameter } from "@src/Shared/Utils";
import { QueryParam } from "@src/Components/Client/Common/Enums";
import { CANDIDATE_HOME_SCREEN_TABS, PATHS } from "@src/Shared/const";

const useNavigation = () => {
  const navigate = useNavigate();
  const getJobId = () => getQueryParameter(QueryParam.JOB_ID) || "";
  const getCandidateId = () => getQueryParameter(QueryParam.CANDIDATE_ID) || "";
  const getActiveTab = () =>
    getQueryParameter(QueryParam.ACTIVE_TAB) ||
    CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW;
  const getInterviewCode = () =>
    getQueryParameter(QueryParam.INTERVIEW_CODE) || "";

  const navigateToHomePageTab = (
    activeTab?: string,
    jobId?: string,
    candidateId?: string
  ) => {
    navigate(
      `/?${QueryParam.ACTIVE_TAB}=${
        activeTab || CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW
      }&${QueryParam.JOB_ID}=${jobId}&${QueryParam.CANDIDATE_ID}=${candidateId}`
    );
  };

  const navigateToCandidateProfile = (jobId?: string, candidateId?: string) => {
    navigate(
      `${PATHS.CANDIDATE_PROFILE}?${QueryParam.JOB_ID}=${jobId}&${QueryParam.CANDIDATE_ID}=${candidateId}`
    );
  };

  const navigateToCodingInterview = (
    jobId?: string,
    candidateId?: string,
    interviewCode?: string
  ) => {
    navigate(
      `${PATHS.HOME}?jobId=${jobId}&candidateId=${candidateId}&interviewCode=${interviewCode}`
    );
  };

  const navigateToPreScreeningInterview = (
    jobId?: string,
    candidateId?: string,
    interviewCode?: string
  ) => {
    navigate(
      `${PATHS.QUESTION}?jobId=${jobId}&candidateId=${candidateId}&interviewCode=${interviewCode}`
    );
  };

  return {
    navigateToHomePageTab,
    navigateToCodingInterview,
    navigateToPreScreeningInterview,
    getJobId,
    getCandidateId,
    getActiveTab,
    getInterviewCode,
    navigateToCandidateProfile,
  };
};

export default useNavigation;
