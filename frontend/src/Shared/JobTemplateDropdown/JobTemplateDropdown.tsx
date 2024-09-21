import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/20/solid";
import { JobDetails } from "@src/Components/Client/Store/jobSlice";
import { useState } from "react";
import { fontSizes } from "../fontSizes";

interface JobTemplateDropdownProps {
  jobDetails: JobDetails[];
  selectedJobId: string | null;
  setSelectedJobId: (id: string) => void;
}

const JobTemplateDropdown: React.FC<JobTemplateDropdownProps> = ({
  jobDetails,
  selectedJobId,
  setSelectedJobId,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="relative inline-block w-full">
      <div
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex justify-between items-center px-4 py-2 border rounded-md cursor-pointer bg-white-50">
        <span className={`${fontSizes["heading-6"]}`}>
          {jobDetails?.find((job) => job.jobId === selectedJobId)?.title ||
            "Select a job"}
        </span>
        {isDropdownOpen ? (
          <ChevronUpIcon className="w-5 h-5" />
        ) : (
          <ChevronDownIcon className="w-5 h-5" />
        )}
      </div>

      {isDropdownOpen && (
        <ul
          className="absolute mt-1 w-full bg-white-50 border rounded-md shadow-2xl z-10 max-h-60 overflow-auto"
          onMouseLeave={() => setIsDropdownOpen(!isDropdownOpen)}>
          {jobDetails.map((job) => (
            <li
              key={job.jobId}
              onClick={() => {
                setSelectedJobId(job.jobId);
                setIsDropdownOpen(false);
              }}
              className={`px-4 py-2  ${
                fontSizes["heading-6"]
              } cursor-pointer hover:bg-gray-100 ${
                job.jobId === selectedJobId ? "bg-gray-100" : ""
              }`}>
              {job.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default JobTemplateDropdown;
