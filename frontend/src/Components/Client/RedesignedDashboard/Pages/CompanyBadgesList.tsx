import React from "react";
import { WorkExperience } from "../../Store/candidateSummarySlice";
import CompanyBadge from "../../Common/CompanyBadge/CompanyBadge";

interface CompanyBadgesListProps {
  companiesName: WorkExperience[];
}

const CompanyBadgesList: React.FC<CompanyBadgesListProps> = ({
  companiesName,
}) => {
  return (
    <div className="flex space-x-3">
      {companiesName.length > 0 &&
        companiesName.map((companyName, index) => (
          <CompanyBadge key={index} companyName={companyName.company} />
        ))}
    </div>
  );
};

export default CompanyBadgesList;
