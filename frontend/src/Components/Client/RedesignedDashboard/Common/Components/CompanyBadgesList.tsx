import React from "react";
import { WorkExperience } from "@src/Components/Client/Store/candidateSummarySlice";
import CompanyBadge from "@src/Components/Client/Common/CompanyBadge/CompanyBadge";
import { MAX_DISPLAYED_COMPANIES } from "@src/Components/Client/Common/const";

interface CompanyBadgesListProps {
  companiesName: WorkExperience[];
}

const CompanyBadgesList: React.FC<CompanyBadgesListProps> = ({
  companiesName,
}) => {
  return (
    <div className="flex space-x-3">
      {companiesName.length > 0 &&
        companiesName
          .slice(0, MAX_DISPLAYED_COMPANIES)
          .map((companyName, index) => (
            <CompanyBadge key={index} companyName={companyName.company} />
          ))}
    </div>
  );
};

export default CompanyBadgesList;
