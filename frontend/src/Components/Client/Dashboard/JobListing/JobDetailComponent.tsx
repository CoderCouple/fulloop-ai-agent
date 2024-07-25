import React, { useState } from "react";
import { MapPinIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import StatusCard from "@src/Shared/StatusCard/StatusCard";
import { JobDetails } from "../../Store/jobSlice";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import EllipsisMenu from "@src/Shared/EllipsisMenu/EllipsisMenu";
import EditJobComponent from "./EditJobComponent";

interface JobDetailComponentProps {
  job: JobDetails;
  setSelectedIcon: (iconId: number) => void;
}

const JobDetailComponent: React.FC<JobDetailComponentProps> = ({
  job,
  setSelectedIcon,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();

  const handleJobClick = async (jobId: string) => {
    navigate(PATHS.CANDIDATES_SUMMARY);
    setSelectedIcon(2);
    console.log(jobId);
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <div className="flex-1 p-4 bg-white-50 h-screen border rounded-lg mt-8 ml-4 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700">
      <div>
        <div className="flex justify-between mb-2">
          <h2 className="text-2xl font-bold">{job.title}</h2>
          <div className="flex gap-2 items-center">
            {!isEditing && (
              <div>
                <PencilSquareIcon
                  className="text-primary-500 w-10 h-10 cursor-pointer hover:text-primary-700 hover:scale-105 transition-all duration-300"
                  onClick={handleEditToggle}
                />
              </div>
            )}
            <EllipsisMenu options={[{ text: "Resume Bulk Upload" }]} />
          </div>
        </div>
        {(job.location.city || job.location.state || job.location.country) && (
          <div className="flex items-center mb-4">
            <MapPinIcon className="w-5 h-5 text-gray-400" />
            <div className="text-gray-700 text-sm ml-1">
              {job.location.city && <span>{job.location.city + ", "}</span>}
              {job.location.state && <span>{job.location.state + ", "}</span>}
              {job.location.country && <span>{job.location.country}</span>}
            </div>
          </div>
        )}
        <div className="flex justify-between items-center mb-4">
          <StatusCard
            bgColor="bg-green-100"
            hoverColor="bg-green-300"
            iconSrc="/assets/shortlisted_users_icon.svg"
            count={
              job.statistics.applied +
              job.statistics.shortListed +
              job.statistics.rejected +
              job.statistics.resumeReviewed
            }
            label="Applied"
            onClick={() => handleJobClick(job.jobId)}
          />
          <StatusCard
            bgColor="bg-yellow-100"
            hoverColor="bg-yellow-300"
            iconSrc="/assets/shortlisted_users_icon.svg"
            count={job.statistics.shortListed}
            label="Shortlisted"
            onClick={() => handleJobClick(job.jobId)}
          />
          <StatusCard
            bgColor="bg-purple-100"
            hoverColor="bg-purple-300"
            iconSrc="/assets/interviewed_users_icon.png"
            count={job.statistics.resumeReviewed}
            label="Reviewed"
            onClick={() => handleJobClick(job.jobId)}
          />
          <StatusCard
            bgColor="bg-red-100"
            hoverColor="bg-red-300"
            iconSrc="/assets/rejected_users_icon.svg"
            count={job.statistics.rejected}
            label="Rejected"
            onClick={() => handleJobClick(job.jobId)}
          />
        </div>
        {isEditing ? (
          <EditJobComponent
            job={job}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        ) : (
          <div>
            <h3 className="text-xl font-semibold mb-2 mt-4">Job Description</h3>
            <p className="text-gray-700 mb-4">{job.jobDescription}</p>
            <div className="flex flex-wrap mb-2 w-4/5">
              <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                {job.employmentType}
              </span>
              <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                {job.role}
              </span>
              {!!job.requiredSkills &&
                job.requiredSkills.length > 0 &&
                job.requiredSkills?.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 border px-2 py-1 m-1 rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
            </div>
            {!!job.requirements && job.requirements.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-2">Requirements</h3>
                <ul className="list-none pl-6 text-gray-700">
                  {job.requirements?.map((requirement, index) => (
                    <li key={index} className="custom-bullet">
                      {requirement}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetailComponent;
