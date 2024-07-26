import React from 'react';
import { companies, CompanyID } from '../../Dashboard/const';

interface CompanyLogoSectionProps {
  isGodModeOn: boolean;
}

const CompanyLogoSection: React.FC<CompanyLogoSectionProps> = ({ isGodModeOn }) => {
  const selectedCompany = isGodModeOn
    ? companies.find(company => company.id === CompanyID.PREPTO)
    : companies.find(company => company.id === CompanyID.EBAY);

  return (
    <div className="border rounded-md p-1">
      <img
        src={selectedCompany?.logo}
        alt={selectedCompany?.name}
        className={`${!isGodModeOn ? "w-8 h-8" : "w-10 h-10"} `}
      />
    </div>
  );
};

export default CompanyLogoSection;
