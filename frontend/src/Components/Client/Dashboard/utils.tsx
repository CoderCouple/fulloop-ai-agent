import { EMPLOYMENT_TYPE, WORKPLACE_TYPE } from "./Enums/enums";

export const renderScore = (score: number | null) => {
  if (score === null || score === undefined) {
    return <span className="text-red-500 text-4xl">-</span>;
  }
  const formattedScore =
    score < 10 ? score.toString().padStart(2, "0") : score.toString();
  if (score < 5) {
    return (
      <span className="text-red-500">
        <span className="text-lg font-semibold">{formattedScore}</span>
      </span>
    );
  }
  if (score <= 8) {
    return (
      <span className="text-yellow-500">
        <span className="text-lg font-semibold">{formattedScore}</span>
      </span>
    );
  }
  return (
    <span className="text-green-500 flex items-center">
      <span className="ml-1 text-lg font-semibold">{formattedScore}</span>
    </span>
  );
};

export const renderStatus = (status: string): JSX.Element => {
  let bgColor, textColor;
  switch (status) {
    case "APPLIED":
      bgColor = "bg-green-100";
      textColor = "text-green-500";
      break;
    case "RESUME_REVIEWED":
      bgColor = "bg-blue-100";
      textColor = "text-blue-500";
      break;
    case "PRE_SCREEN_REQUESTED":
      bgColor = "bg-orange-100";
      textColor = "text-orange-500";
      break;
    case "PRE_SCREEN_COMPLETED":
      bgColor = "bg-green-100";
      textColor = "text-green-500";
      break;
    case "CODING_INTERVIEW_REQUESTED":
      bgColor = "bg-purple-100";
      textColor = "text-purple-500";
      break;
    case "CODING_INTERVIEW_COMPLETED":
      bgColor = "bg-yellow-100";
      textColor = "text-yellow-500";
      break;
    case "HIRED":
      bgColor = "bg-green-100";
      textColor = "text-green-500";
      break;
    case "SHORTLISTED":
      bgColor = "bg-yellow-100";
      textColor = "text-yellow-500";
      break;
    case "REJECTED":
      bgColor = "bg-red-100";
      textColor = "text-red-500";
      break;
    default:
      bgColor = "bg-gray-100";
      textColor = "text-gray-500";
  }
  return (
    <div className="flex items-center">
      <span
        className={`${bgColor} ${textColor} py-1.5 px-1 rounded-md flex justify-center items-center w-full`}
      >
        {formatStatusDisplay(status)}
      </span>
    </div>
  );
};

export const getStatusStyles = (status: string): string => {
  switch (status) {
    case "RESUME_REVIEWED":
      return "bg-blue-100 text-blue-500 cursor-pointer outline-none w-full";
    case "PRE_SCREEN_REQUESTED":
      return "bg-orange-100 text-orange-500 cursor-pointer outline-none w-full";
    case "PRE_SCREEN_COMPLETED":
      return "bg-green-100 text-green-500 cursor-pointer outline-none w-full";
    case "CODING_INTERVIEW_REQUESTED":
      return "bg-purple-100 text-purple-500 cursor-pointer outline-none w-full";
    case "CODING_INTERVIEW_COMPLETED":
      return "bg-yellow-100 text-yellow-500 cursor-pointer outline-none w-full";
    case "HIRED":
      return "bg-green-100 text-green-500 cursor-pointer outline-none w-full";
    case "SHORTLISTED":
      return "bg-yellow-100 text-yellow-500 cursor-pointer outline-none w-full";
    case "REJECTED":
      return "bg-red-100 text-red-500 cursor-pointer outline-none w-full";
    default:
      return "bg-gray-100 text-gray-500 cursor-pointer outline-none w-full";
  }
};

// export const statusOptions: Record<string, string[]> = {
//   RESUME_REVIEWED: ["PRE_SCREEN_REQUESTED", "REJECTED"],
//   PRE_SCREEN_COMPLETED: ["CODING_INTERVIEW_REQUESTED", "REJECTED"],
//   CODING_INTERVIEW_COMPLETED: ["HIRED", "REJECTED"],
//   REJECTED: [],
// };
export const statusOptions: Record<string, string[]> = {
  RESUME_REVIEWED: [
    "SHORTLISTED",
    "REJECTED",
    "PRE_SCREEN_REQUESTED",
    "CODING_INTERVIEW_REQUESTED",
  ],
  SHORTLISTED: [
    "RESUME_REVIEWED",
    "REJECTED",
    "PRE_SCREEN_REQUESTED",
    "CODING_INTERVIEW_REQUESTED",
  ],
  REJECTED: [
    "RESUME_REVIEWED",
    "SHORTLISTED",
    "PRE_SCREEN_REQUESTED",
    "CODING_INTERVIEW_REQUESTED",
  ],
  PRE_SCREEN_REQUESTED: [
    "RESUME_REVIEWED",
    "SHORTLISTED",
    "REJECTED",
    "CODING_INTERVIEW_REQUESTED",
  ],
  CODING_INTERVIEW_REQUESTED: ["RESUME_REVIEWED", "SHORTLISTED", "REJECTED"],
};

export const formatStatusDisplay = (status: string): string => {
  switch (status) {
    case "APPLIED":
      return "Applied";
    case "RESUME_REVIEWED":
      return "Resume Reviewed";
    case "PRE_SCREEN_REQUESTED":
      return "Pre Screen Requested";
    case "PRE_SCREEN_COMPLETED":
      return "Pre-Screen Completed";
    case "CODING_INTERVIEW_REQUESTED":
      return "Coding Requested";
    case "CODING_INTERVIEW_COMPLETED":
      return "Coding Interview Completed";
    case "HIRED":
      return "Hired";
    case "REJECTED":
      return "Rejected";
    case "SHORTLISTED":
      return "Shortlisted";
    default:
      return status;
  }
};

export function getEmploymentType(employmentType: string): EMPLOYMENT_TYPE {
  const employmentTypeMap: { [key: string]: EMPLOYMENT_TYPE } = {
    FULL_TIME: EMPLOYMENT_TYPE.FULL_TIME,
    PART_TIME: EMPLOYMENT_TYPE.PART_TIME,
    CONTRACT: EMPLOYMENT_TYPE.CONTRACT,
    INTERN: EMPLOYMENT_TYPE.INTERN,
  };

  if (employmentType in employmentTypeMap) {
    return employmentTypeMap[employmentType];
  } else {
    return employmentTypeMap["FULL_TIME"];
  }
}

export function getWorkplaceType(workplaceType: string): WORKPLACE_TYPE {
  const workplaceTypeMap: { [key: string]: WORKPLACE_TYPE } = {
    HYBRID: WORKPLACE_TYPE.HYBRID,
    ONSITE: WORKPLACE_TYPE.ONSITE,
    REMOTE: WORKPLACE_TYPE.REMOTE,
  };

  if (workplaceType in workplaceTypeMap) {
    return workplaceTypeMap[workplaceType];
  } else {
    return workplaceTypeMap["HYBRID"];
  }
}
