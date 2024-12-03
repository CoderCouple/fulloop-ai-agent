import { useNavigate } from "react-router-dom";
import { CandidateApplicationTabs, QueryParam } from "../Enums";
import { PATHS } from "@src/Shared/const";
import { getQueryParameter } from "@src/Shared/Utils";
import { IconEnum } from "../../Dashboard/const";
import { CandidateSummary } from "@src/store/features/candidateSummarySlice";

const useNavigation = () => {
  const navigate = useNavigate();
  const getJobId = () => getQueryParameter(QueryParam.JOB_ID) || "";
  const getCandidateId = () => getQueryParameter(QueryParam.CANDIDATE_ID) || "";
  const getActiveTab = () =>
    getQueryParameter(QueryParam.ACTIVE_TAB) || QueryParam.DEAFAULT_ACTIVE_TAB;

  const navigateToJobPage = (jobId: string) => {
    navigate(`/?jobId=${jobId}`);
  };

  const navigateToIndividualCandidateSummaryPage = (
    candidateId: string,
    jobId: string,
    activeTab?: string
  ) => {
    const tab = activeTab || CandidateApplicationTabs.OVERALL;
    navigate(
      `${PATHS.INDIVIDUAL_CANDIDATE_PAGE}/?activeTab=${tab}&jobId=${jobId}&candidateId=${candidateId}`
    );
  };

  const navigateToCandidatesSummaryPage = (
    activeTab: string,
    jobId: string
  ) => {
    navigate(
      `${PATHS.CANDIDATES_SUMMARY}?activeTab=${activeTab}&jobId=${jobId}`
    );
  };

  const navigateToCandidateSearchPage = () => {
    navigate(`${PATHS.CANDIDATE_SEARCH}`);
  };

  const navigateToCandidateProfilePage = (
    candidateSummary: CandidateSummary
  ) => {
    navigate(`${PATHS.CANDIDATE_PROFILE}`, {
      state: {
        candidateSummary,
      },
    });
  };

  const iconSelected = (
    iconId: number,
    setSelectedIcon: (iconId: number) => void
  ) => {
    const jobId = getJobId();
    const candidateId = getCandidateId();
    const activeTab = getActiveTab();

    if (iconId === IconEnum.ICON1) {
      navigateToJobPage(jobId);
    } else if (iconId === IconEnum.ICON2) {
      navigateToCandidatesSummaryPage(activeTab, jobId);
    } else if (iconId === IconEnum.ICON3) {
      navigateToIndividualCandidateSummaryPage(candidateId, jobId, activeTab);
    } else if (iconId === IconEnum.ICON4) {
      navigateToCandidateSearchPage();
    }
    setSelectedIcon(iconId);
  };

  return {
    navigateToJobPage,
    navigateToIndividualCandidateSummaryPage,
    navigateToCandidatesSummaryPage,
    iconSelected,
    getJobId,
    getCandidateId,
    getActiveTab,
    navigateToCandidateProfilePage,
  };
};

export default useNavigation;
