import React from "react";

interface CompanyBadgeProps {
  companyName: string;
}

const CompanyBadge: React.FC<CompanyBadgeProps> = ({ companyName }) => {
  return (
    <div className="bg-primary-100 text-primary-900 py-2 px-2 rounded-lg shadow-md text-[10px] font-bold">
      {companyName}
    </div>
  );
};

export default CompanyBadge;
