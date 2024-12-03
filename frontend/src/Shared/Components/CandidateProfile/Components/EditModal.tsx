import {
  AcademicCapIcon,
  BriefcaseIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import Button from "@src/Shared/Button/Button";
import { useState } from "react";

const EXPERIENCE_DATA = [
  {
    company: "Google",
    role: "Software Engineer",
    duration: "2016 - 2020",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  },
];

const EDUCATION_DATA = [
  {
    institution: "University of California, Los Angeles",
    degree: "Bachelor of Science in Computer Science",
    location: "Los Angeles, CA",
    duration: "2016 - 2020",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  },
];

enum EditModalTab {
  WORK_EXPERIENCE = "WORK_EXPERIENCE",
  EDUCATION = "EDUCATION",
}

interface EditModalProps {
  onCancel: () => void;
}

const EditModal = ({ onCancel }: EditModalProps) => {
  const [selectedTab, setSelectedTab] = useState<EditModalTab>(
    EditModalTab.WORK_EXPERIENCE
  );

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity">
      <div className="fixed inset-0 z-10 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <div className="relative transform overflow-hidden rounded-lg bg-white-50 px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
            {/* Tab buttons */}
            <div className="flex space-x-4 mb-6">
              <Button
                title="Work Experience"
                StartIcon={BriefcaseIcon}
                onClick={() => setSelectedTab(EditModalTab.WORK_EXPERIENCE)}
                buttonColor={
                  selectedTab === EditModalTab.WORK_EXPERIENCE
                    ? "bg-main-color-900"
                    : "bg-white-50"
                }
                titleColor={
                  selectedTab === EditModalTab.WORK_EXPERIENCE
                    ? "text-white-50"
                    : "text-gray-900"
                }
                className="hover:text-white-50"
              />
              <Button
                title="Education"
                buttonColor={
                  selectedTab === EditModalTab.EDUCATION
                    ? "bg-main-color-900"
                    : "bg-white-50"
                }
                titleColor={
                  selectedTab === EditModalTab.EDUCATION
                    ? "text-white-50"
                    : "text-gray-900"
                }
                StartIcon={AcademicCapIcon}
                className="hover:text-white-50"
                onClick={() => setSelectedTab(EditModalTab.EDUCATION)}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                {selectedTab === EditModalTab.WORK_EXPERIENCE
                  ? "Edit Work Experience"
                  : "Edit Education"}
              </h3>

              {selectedTab === EditModalTab.WORK_EXPERIENCE && (
                <div>
                  {EXPERIENCE_DATA.map((experience, index) => (
                    <div
                      key={index}
                      className="space-y-3 border-b border-gray-200 pb-4"
                    >
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Company
                        </label>
                        <input
                          type="text"
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={experience.company}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Role
                        </label>
                        <input
                          type="text"
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={experience.role}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Duration
                        </label>
                        <input
                          type="text"
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={experience.duration}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={experience.description}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedTab === EditModalTab.EDUCATION && (
                <div>
                  {EDUCATION_DATA.map((education, index) => (
                    <div
                      key={index}
                      className="space-y-3 border-b border-gray-200 pb-4"
                    >
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Institution
                        </label>
                        <input
                          type="text"
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={education.institution}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Degree
                        </label>
                        <input
                          type="text"
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={education.degree}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Location
                        </label>
                        <input
                          type="text"
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={education.location}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Duration
                        </label>
                        <input
                          type="text"
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={education.duration}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Description
                        </label>
                        <textarea
                          rows={3}
                          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                          defaultValue={education.description}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="inline-flex w-full items-center justify-center rounded-md border border-dashed border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                <PlusIcon className="mr-2 h-5 w-5" />
                Add New Entry
              </button>
            </div>

            <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
              <Button title="Save" className="flex justify-center" />
              <Button
                title="Cancel"
                className="flex justify-center hover:bg-white-100 border border-gray-300"
                buttonColor="bg-white-50"
                titleColor="text-gray-900"
                onClick={onCancel}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
