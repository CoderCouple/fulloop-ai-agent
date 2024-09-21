import React from "react";
import { JobDetail } from "../Api/Api";
import Button from "@src/Shared/Button/Button";
import {
  getEmploymentType,
  getWorkplaceType,
} from "@src/Components/Client/Dashboard/utils";
import { fontSizes } from "@src/Shared/fontSizes";
import { JobDetails } from "@src/Components/Client/Store/jobSlice";

interface JobOverviewProps {
  jobDetail: JobDetail | JobDetails | null;
  setActiveTab?: (text: string) => void;
}

const JobOverview: React.FC<JobOverviewProps> = ({
  jobDetail,
  setActiveTab,
}) => {
  return (
    <div className="space-y-5 bg-white-50 py-8 px-10 rounded-lg">
      <div>
        <p className={`${fontSizes["heading-6"]}  text-gray-700 mb-1`}>
          {jobDetail?.jobDescription}
        </p>
      </div>
      {jobDetail && jobDetail?.requirements && (
        <div>
          <h3 className={`${fontSizes["heading-5"]} font-semibold`}>
            Requirements
          </h3>
          <ul
            className={`${fontSizes["heading-6"]} font-normal list-disc list-inside text-gray-700`}>
            {jobDetail &&
              jobDetail?.requirements.map((requirement, index) => (
                <li className="font-poppins" key={index}>
                  {requirement}
                </li>
              ))}
          </ul>
        </div>
      )}
      {jobDetail &&
        (jobDetail?.employmentType ||
          jobDetail?.workplaceType ||
          jobDetail?.location) && (
          <div className="space-y-1">
            <h3 className={`${fontSizes["heading-5"]} font-semibold`}>
              Details
            </h3>
            {jobDetail?.employmentType && (
              <p className={`${fontSizes["heading-6"]} font-medium`}>
                Employment Type:{" "}
                <span className="font-normal  text-gray-700">
                  {getEmploymentType(jobDetail.employmentType)}
                </span>
              </p>
            )}
            {jobDetail?.workplaceType && (
              <p className={`${fontSizes["heading-6"]} font-medium`}>
                Workplace Type:{" "}
                <span className="font-normal  text-gray-700">
                  {getWorkplaceType(jobDetail.workplaceType)}
                </span>
              </p>
            )}
            {jobDetail?.location && (
              <p className={`${fontSizes["heading-6"]} font-medium`}>
                Location:{" "}
                <span className="font-normal  text-gray-700">
                  {jobDetail?.location.city}, {jobDetail?.location.state},{" "}
                  {jobDetail?.location.country}
                </span>
              </p>
            )}
            {(jobDetail?.salary.minAmount || jobDetail?.salary.maxAmount) && (
              <p className={`${fontSizes["heading-6"]} font-medium`}>
                Compensation:{" "}
                {jobDetail?.salary.minAmount && (
                  <span className="font-normal text-gray-700">
                    ${jobDetail?.salary.minAmount} -{" "}
                  </span>
                )}
                {jobDetail?.salary.maxAmount && (
                  <span className="font-normal text-gray-700">
                    {" "}
                    ${jobDetail?.salary.maxAmount}
                  </span>
                )}
              </p>
            )}
          </div>
        )}
      <div className="flex justify-center">
        {setActiveTab && (
          <Button
            title="Apply"
            onClick={() => setActiveTab("Application")}
            className="w-1/3 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-900 hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-900"></Button>
        )}
      </div>
    </div>
  );
};

export default JobOverview;
