import {
  CANDIDATE_STATUS,
  CANDIDATE_STATUS_MENU_OPTIONS,
  CandidateApplicationTabs,
} from "./Enums";

export function getCandidateStatus(status: string): CANDIDATE_STATUS {
  const statusMap: { [key: string]: CANDIDATE_STATUS } = {
    APPLIED: CANDIDATE_STATUS.APPLIED,
    RESUME_REVIEWED: CANDIDATE_STATUS.RESUME_REVIEWED,
    SHORTLISTED: CANDIDATE_STATUS.SHORTLISTED,
    PRE_SCREEN_REQUESTED: CANDIDATE_STATUS.PRE_SCREEN_REQUESTED,
    PRE_SCREEN_COMPLETED: CANDIDATE_STATUS.PRE_SCREEN_COMPLETED,
    CODING_INTERVIEW_REQUESTED: CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED,
    CODING_INTERVIEW_COMPLETED: CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED,
    REJECTED: CANDIDATE_STATUS.REJECTED,
  };

  return statusMap[status.toUpperCase()] || CANDIDATE_STATUS.REJECTED;
}

export function findCandidateStatusKey(
  value: string
): keyof typeof CANDIDATE_STATUS_MENU_OPTIONS | undefined {
  const entry = Object.entries(CANDIDATE_STATUS_MENU_OPTIONS).find(
    ([, statusValue]) => statusValue === value
  );
  return entry
    ? (entry[0] as keyof typeof CANDIDATE_STATUS_MENU_OPTIONS)
    : undefined;
}

export const getStatusStyles = (status: CANDIDATE_STATUS) => {
  switch (status) {
    case CANDIDATE_STATUS.APPLIED:
      return {
        label: CANDIDATE_STATUS.APPLIED,
        bgColor: "bg-blue-100",
        textColor: "text-blue-800",
      };
    case CANDIDATE_STATUS.RESUME_REVIEWED:
      return {
        label: CANDIDATE_STATUS.RESUME_REVIEWED,
        bgColor: "bg-yellow-100",
        textColor: "text-yellow-800",
      };
    case CANDIDATE_STATUS.SHORTLISTED:
      return {
        label: CANDIDATE_STATUS.SHORTLISTED,
        bgColor: "bg-green-100",
        textColor: "text-green-800",
      };
    case CANDIDATE_STATUS.REJECTED:
      return {
        label: CANDIDATE_STATUS.REJECTED,
        bgColor: "bg-red-100",
        textColor: "text-red-800",
      };
    case CANDIDATE_STATUS.PRE_SCREEN_REQUESTED:
      return {
        label: CANDIDATE_STATUS.PRE_SCREEN_REQUESTED,
        bgColor: "bg-orange-100",
        textColor: "text-orange-800",
      };
    case CANDIDATE_STATUS.PRE_SCREEN_COMPLETED:
      return {
        label: CANDIDATE_STATUS.PRE_SCREEN_COMPLETED,
        bgColor: "bg-yellow-100",
        textColor: "text-yellow-800",
      };
    case CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED:
      return {
        label: CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED,
        bgColor: "bg-purple-100",
        textColor: "text-purple-800",
      };
    case CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED:
      return {
        label: CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED,
        bgColor: "bg-indigo-100",
        textColor: "text-indigo-800",
      };
    default:
      return {
        label: "Unknown",
        bgColor: "bg-gray-100",
        textColor: "text-gray-800",
      };
  }
};

export const getScoresColorClass = (
  value: number
): { textColor: string; bgColor: string } => {
  switch (true) {
    case value && value <= 4:
      return { textColor: "text-red-500", bgColor: "bg-red-100" };
    case value >= 7:
      return { textColor: "text-green-500", bgColor: "bg-green-100" };
    case value > 4 && value < 7:
      return { textColor: "text-yellow-500", bgColor: "bg-yellow-100" };
    default:
      return { textColor: "text-gray-900", bgColor: "bg-gray-100" };
  }
};

export const shouldDisplayCandidate = (activeTab: string, status: CANDIDATE_STATUS) => {
  switch (activeTab) {
    case CandidateApplicationTabs.OVERALL:
      return true;
    case CandidateApplicationTabs.RESUME:
      return (
        status === CANDIDATE_STATUS.RESUME_REVIEWED ||
        status === CANDIDATE_STATUS.PRE_SCREEN_REQUESTED
      );
    case CandidateApplicationTabs.PRESCREENING:
      return (
        status === CANDIDATE_STATUS.PRE_SCREEN_COMPLETED ||
        status === CANDIDATE_STATUS.CODING_INTERVIEW_REQUESTED
      );
    case CandidateApplicationTabs.CODING:
      return status === CANDIDATE_STATUS.CODING_INTERVIEW_COMPLETED;
    case CandidateApplicationTabs.SHORTLISTED:
      return status === CANDIDATE_STATUS.SHORTLISTED;
    case CandidateApplicationTabs.REJECTED:
      return status === CANDIDATE_STATUS.REJECTED;
    default:
      return true;
  }
};
