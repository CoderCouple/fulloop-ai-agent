import React from "react";
import clsx from "clsx";
import { MAX_COMPANY_NAME_LENGTH } from "../const";
import HoverModal from "../Modal/FeedbackModal";

interface CompanyBadgeProps {
  companyName: string;
}

const CompanyBadge: React.FC<CompanyBadgeProps> = ({ companyName }) => {
  const truncatedName =
    companyName.length > MAX_COMPANY_NAME_LENGTH
      ? `${companyName.slice(0, MAX_COMPANY_NAME_LENGTH)}...`
      : companyName;

  return (
    <HoverModal
      feedback={companyName.length > MAX_COMPANY_NAME_LENGTH ? companyName : ""}
    >
      <div
        className={clsx(
          "bg-primary-100 text-primary-900 py-2 px-2 rounded-lg text-[10px] font-bold"
        )}
      >
        {truncatedName}
      </div>
    </HoverModal>
  );
};

export default CompanyBadge;
