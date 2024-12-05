import { PencilIcon } from "@heroicons/react/24/outline";
import EditModal from "../EditModal";
import { useState } from "react";
import { WorkExperience } from "@src/store/features/candidateSummarySlice";
interface WorkExperienceViewProps {
  workExperience: WorkExperience[];
}

const WorkExperienceView = ({ workExperience }: WorkExperienceViewProps) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  return (
    <>
      <div className="mx-3 mt-2 bg-white-50 rounded-lg shadow-md overflow-hidden">
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 ">
              <h2 className="text-xl font-semibold text-gray-900">
                Work Experience
              </h2>
              <PencilIcon
                className="w-4 h-4 text-gray-600 cursor-pointer"
                onClick={() => setIsEditModalOpen(true)}
              />
            </div>
            <div className="flex items-end gap-2 mb-4">
              <span className="text-5xl font-semibold text-green-500">8</span>
              <span className="text-gray-500 mb-1">/</span>
              <span className="text-gray-500 text-2xl">10</span>
            </div>
          </div>
          <div className="space-y-6">
            {workExperience.map((experience) => (
              <div className="flex justify-between">
                <div className="flex-grow">
                  <div className="mb-1 flex justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">
                        {experience.company}
                      </h3>
                      <p className="text-primary-600 text-sm">
                        {experience.jobTitle}
                      </p>
                    </div>
                    <div className="text-sm whitespace-nowrap ml-4 font-medium">
                      {experience.dates}
                    </div>
                  </div>
                  <p className="text-gray-700 mt-2 text-sm ms-4">
                    <ol className="list-disc">
                      {experience.responsibilities.map((resp) => (
                        <li>{resp}</li>
                      ))}
                    </ol>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {isEditModalOpen && (
        <EditModal onCancel={() => setIsEditModalOpen(false)} />
      )}
    </>
  );
};

export default WorkExperienceView;
