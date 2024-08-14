import { CANDIDATE_STATUS } from "./Enums";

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
