import React, { useEffect, useRef, useState } from "react";
import { MapPinIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import StatusCard from "@src/Shared/StatusCard/StatusCard";
import { JobDetails } from "../../Store/jobSlice";
import { EllipsisMenuOptions } from "@src/Shared/const";
import EllipsisMenu from "@src/Shared/EllipsisMenu/EllipsisMenu";
import EditJobComponent from "./EditJobComponent";
import { getEmploymentType } from "../utils";
import { getDomainUrl } from "@src/Shared/Utils";
import PopupModal from "../../Common/Modal/PopupModal";
import JobApplicationLink from "../../Common/JobApplicationLink/JobApplicationLink";
import { LayoutOffsets } from "../../Common/GetScreenDimensions/const";
import { useDynamicHeight } from "../../Common/GetScreenDimensions/GetScreenDimensions";
import useNavigation from "../../Common/Navigation/Navigation";

interface JobDetailComponentProps {
  job: JobDetails;
  setSelectedIcon: (iconId: number) => void;
}

const JobDetailComponent: React.FC<JobDetailComponentProps> = ({
  job,
  setSelectedIcon,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const { navigateToCandidatesSummaryPage, getActiveTab} = useNavigation();

  const activeTab = getActiveTab();

  const handleJobClick = async (jobId: string) => {
    navigateToCandidatesSummaryPage(activeTab, job.jobId)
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

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  const [jobLink, setJobLink] = useState("");

  const generateJobApplicationLink = (jobId: string) => {
    const url = getDomainUrl();
    const link = url + `/candidate-application?jobId=${jobId}`;
    setJobLink(link);
    openModal();
  };

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [job]);

  const height = useDynamicHeight(LayoutOffsets.HeightOffset)

  return (
    <div
      ref={scrollRef}
      style={{ height }}
      className="flex-1 p-4 mr-4 bg-white-50 h-screen border rounded-lg overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700"
    >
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
            <EllipsisMenu
              options={[
                { text: EllipsisMenuOptions.RESUME_BULK_UPLOAD },
                {
                  text: EllipsisMenuOptions.JOB_APPLICATION_LINK,
                  onClickFunction: () => generateJobApplicationLink(job.jobId),
                },
              ]}
            />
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
            bgColor="bg-gray-50"
            hoverColor="bg-green-300"
            IconBackgroundColor="border-green-600"
            IconClassName="w-6 h-6 text-green-600"
            count={job.statistics.applied}
            label="Applied"
            onClick={() => handleJobClick(job.jobId)}
          />
          <StatusCard
            bgColor="bg-gray-50"
            hoverColor="bg-purple-300"
            IconBackgroundColor="border-purple-600"
            IconClassName="w-6 h-6 text-purple-600"
            count={job.statistics.preScreenCompleted}
            label="Screened"
            onClick={() => handleJobClick(job.jobId)}
          />
          <StatusCard
            bgColor="bg-gray-50"
            hoverColor="bg-red-300"
            IconBackgroundColor="border-red-600"
            IconClassName="w-6 h-6 text-red-600"
            iconSrc="/assets/rejected_users_icon.svg"
            count={job.statistics.codingInterviewCompleted}
            label="Interviewed"
            onClick={() => handleJobClick(job.jobId)}
          />
          <StatusCard
            bgColor="bg-gray-50"
            hoverColor="bg-yellow-300"
            IconBackgroundColor="border-yellow-600"
            IconClassName="w-6 h-6 text-yellow-600"
            count={job.statistics.shortlisted}
            label="Shortlisted"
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
              {job.employmentType && (
                <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                  {getEmploymentType(job.employmentType)}
                </span>
              )}
              {job.role && (
                <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                  {job.role}
                </span>
              )}
              {!!job.requiredSkills &&
                job.requiredSkills.length > 0 &&
                job.requiredSkills[0] !== "" &&
                job.requiredSkills?.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 border px-2 py-1 m-1 rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
            </div>
            {!!job.requirements &&
              job.requirements.length > 0 &&
              job.requirements[0] !== "" && (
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
      <PopupModal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Job Application Link"
      >
        <JobApplicationLink link={jobLink} />
      </PopupModal>
    </div>
  );
};

export default JobDetailComponent;
