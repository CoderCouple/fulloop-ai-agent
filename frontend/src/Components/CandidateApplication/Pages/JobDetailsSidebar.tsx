import React from "react";
import { JobDetail } from "../Api/Api";
import { getEmploymentType } from "@src/Components/Client/Dashboard/utils";
import { fontSizes } from "@src/Shared/fontSizes";

interface JobDetailsSidebarProps {
  jobDetail: JobDetail | null;
}

const JobDetailsSidebar: React.FC<JobDetailsSidebarProps> = ({ jobDetail }) => {
  return (
    <div
      className={`${fontSizes["heading-5"]} space-y-8 py-4 text-xl border-l-2 border-primary-900 px-5 mt-8`}
    >
      <div>
        <label
          className={`${fontSizes["heading-5"]} text-gray-700 font-poppins font-bold`}
        >
          Location
        </label>
        <p className={`mt-1 text-gray-900`}>
          <span className={`${fontSizes["heading-5"]}`}>
            {jobDetail?.location.city}, {jobDetail?.location.state},{" "}
            {jobDetail?.location.country}
          </span>
        </p>
      </div>
      {jobDetail && jobDetail.employmentType && (
        <div>
          <label
            className={`${fontSizes["heading-5"]} text-gray-700 font-bold`}
          >
            Type
          </label>
          <p className={`${fontSizes["heading-5"]} mt-1 text-gray-900`}>
            {getEmploymentType(jobDetail.employmentType)}
          </p>
        </div>
      )}
      {(jobDetail?.salary.minAmount || jobDetail?.salary.maxAmount) && (
        <div>
          <label
            className={`${fontSizes["heading-5"]} text-gray-700 font-bold`}
          >
            Compensation
          </label>
          <p className="mt-1 text-gray-900">
            {jobDetail?.salary.minAmount && (
              <span className={`${fontSizes["heading-5"]}`}>
                ${jobDetail?.salary.minAmount} -{" "}
              </span>
            )}
            {jobDetail?.salary.maxAmount && (
              <span className={`${fontSizes["heading-5"]}`}>
                {" "}
                ${jobDetail?.salary.maxAmount}
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
};

export default JobDetailsSidebar;
