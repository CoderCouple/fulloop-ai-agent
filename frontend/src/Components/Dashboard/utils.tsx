// src/utils.ts

export const renderScore = (score: number): JSX.Element => {
    if (score < 5)
      return (
        <span className="text-red-500">
          <span className="text-lg">{score < 10 ? `0${score}` : score}</span>
        </span>
      );
    if (score <= 8)
      return (
        <span className="text-yellow-400">
          <span className="text-lg">{score < 10 ? `0${score}` : score}</span>
        </span>
      );
    return (
      <span className="text-green-500 flex items-center">
        <span className="ml-1 text-lg">{score < 10 ? `0${score}` : score}</span>
      </span>
    );
  };
  
  export const renderStatus = (status: string): JSX.Element => {
    let bgColor, textColor;
    switch (status) {
      case "Applied":
        bgColor = "bg-green-100";
        textColor = "text-green-500";
        break;
      case "Shortlisted":
        bgColor = "bg-yellow-100";
        textColor = "text-yellow-500";
        break;
      case "Interviewed":
        bgColor = "bg-purple-100";
        textColor = "text-purple-500";
        break;
      case "Rejected":
        bgColor = "bg-primary-100";
        textColor = "text-primary-500";
        break;
      default:
        bgColor = "bg-gray-100";
        textColor = "text-gray-500";
    }
    return (
      <div className="flex items-center">
        <span
          className={`${bgColor} ${textColor} px-5 py-1.5 rounded-md flex items-center w-4/5`}
        >
          {status}
        </span>
      </div>
    );
  };
  
  export const getStatusStyles = (status: string): string => {
    switch (status) {
      case "Applied":
        return "bg-green-100 text-green-500 cursor-pointer outline-none w-full";
      case "Interviewed":
        return "bg-purple-100 text-purple-500 cursor-pointer outline-none w-full";
      case "Shortlisted":
        return "bg-yellow-100 text-yellow-500 cursor-pointer outline-none w-full";
      case "Rejected":
        return "bg-red-100 text-red-500 cursor-pointer outline-none w-full";
      default:
        return "bg-gray-100 text-gray-500 cursor-pointer outline-none w-full";
    }
  };
  
  export const statusOptions: Record<string, string[]> = {
    Applied: ["Resume_Reviewed", "Pre_Screen", "Coding", "Rejected"],
    Resume_Reviewed: ["Pre_Screen", "Coding", "Rejected"],
    Pre_Screen: ["Coding", "Rejected"],
    Coding: ["Rejected"],
    Rejected: [],
  };
  