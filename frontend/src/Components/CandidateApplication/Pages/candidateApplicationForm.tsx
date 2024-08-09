import React, { useEffect, useState } from "react";
import { getQueryParameter } from "@src/Shared/Utils";
import { getJobDetail, JobDetail } from "../Api/Api";
import JobOverview from "./JobOverview";
import JobDetailsSidebar from "./JobDetailsSidebar";
import Button from "@src/Shared/Button/Button";
import { postCandidateApplication } from "@src/Components/Client/api/API";
import { fontSizes } from "@src/Shared/fontSizes";
import PopupModal from "@src/Components/Client/Common/Modal/PopupModal";
import ApplicationSuccessfulCard from "./ApplicationSuccessfulCard";
import { useNavigate } from "react-router-dom";
import { CheckCircleIcon } from "@heroicons/react/20/solid";

const CandidateApplicationForm: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [jobDetail, setJobDetail] = useState<JobDetail | null>(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [resume, setResume] = useState<File | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isApplicationSubmitted, setIsApplicationSubmitted] = useState(false);
  const navigate = useNavigate();

  const openModal = () => {
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    navigate("/");
  };

  const jobId = getQueryParameter("jobId");

  useEffect(() => {
    if (jobId) {
      fetchJobDetail(jobId);
    }
  }, [jobId]);

  const fetchJobDetail = async (jobId: string) => {
    try {
      const response = await getJobDetail(jobId);
      setJobDetail(response);
    } catch (error) {
      console.error("Error fetching the job", error);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) {
      alert("Cannot upload the resume");
      return;
    } else {
      setResume(file);
      alert("Resume uploaded successfully");
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      await handleFileUpload(files[0]);
      setUploadedFileName(files[0].name);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      await handleFileUpload(files[0]);
      setUploadedFileName(files[0].name);
    }
  };

  const handleSubmit = async () => {
    setIsApplicationSubmitted(true);
    try {
      if (!isApplicationSubmitted && resume && jobId) {
        await postCandidateApplication(jobId, resume);
        openModal();
      }
    } catch (error) {
      setIsApplicationSubmitted(false);
      alert("Error uploading resume");
    }
  };

  const renderApplicationForm = () => (
    <div id="apply" className="bg-white-50 p-8 rounded shadow-xl md:shadow-2xl">
      <form className="space-y-6">
        <div>
          <label
            className={`${fontSizes["heading-6"]} font-medium text-gray-700`}
          >
            Name<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First Name Last Name"
            className={`${fontSizes["heading-6"]} mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-900 focus:border-primary-900`}
            required
          />
        </div>
        <div>
          <label
            className={`${fontSizes["heading-6"]} font-medium text-gray-700`}
          >
            Email<span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="hello@example.com..."
            className={`${fontSizes["heading-6"]} mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-900 focus:border-primary-900`}
            required
          />
        </div>
        <div>
          <label
            className={`${fontSizes["heading-6"]} font-medium text-gray-700`}
          >
            Resume<span className="text-red-500">*</span>
          </label>
          <div
            className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md ${
              dragActive ? "border-primary-900" : ""
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="space-y-1 text-center">
              {!uploadedFileName && (
                <label htmlFor="file-upload">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      d="M28 8h-8v12H6v8h12v12h8V28h12v-8H28V8z"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </label>
              )}
              {uploadedFileName && (
                <p className={`${fontSizes["heading-7"]} text-gray-500`}>
                  <span className="flex">
                    <CheckCircleIcon className="h-8 w-8 text-green-600" />

                    <span className={`${fontSizes["heading-7"]} mt-2 ml-1`}>
                      {uploadedFileName}
                    </span>
                  </span>
                </p>
              )}
              <div className="flex text-sm text-gray-600">
                <label
                  htmlFor="file-upload"
                  className={`${fontSizes["heading-7"]} relative cursor-pointer bg-white-50 rounded-md font-medium text-primary-900 hover:text-primary-900`}
                >
                  <span>Upload File</span>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    accept=".pdf, .doc, .docx, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="sr-only"
                    required
                  />
                </label>
                <p className={`${fontSizes["heading-7"]} pl-1`}>
                  or drag and drop here
                </p>
              </div>
              <p className={`${fontSizes["heading-7"]} text-gray-500`}>
                PDF, DOC, DOCX up to 5MB
              </p>
            </div>
          </div>
        </div>
        <div>
          <Button
            title="Submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-900 hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-900"
            onClick={handleSubmit}
            disabled={
              isApplicationSubmitted || !name || !email || !uploadedFileName
            }
          ></Button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen relative bg-white-50">
      <PopupModal isOpen={isModalOpen} onClose={closeModal} titleClassName="">
        <ApplicationSuccessfulCard />
      </PopupModal>
      <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center">
        <img
          src="/assets/sign-in-choice-background-pattern.png"
          alt="background"
          className="w-3/4 max-sm:w-full h-full object-cover"
        />
      </div>
      <div className="relative mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="max-md:hidden col-span-1 py-[10%]">
            <div className="px-24 ">
              <JobDetailsSidebar jobDetail={jobDetail} />
            </div>
          </div>
          <div className="col-span-2 px-4">
            <h1
              className={`${fontSizes["heading-3"]} px-1 font-bold text-gray-900 mb-4 max-sm:-mb-4`}
            >
              {jobDetail?.title || "Job Title"}
            </h1>
            <div className="px-1 py-4 -mb-1 bg-white-50">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8 transition-all duration-300">
                  <button
                    onClick={() => setActiveTab("Overview")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 ${
                      fontSizes["heading-5"]
                    } font-medium text-sm ${
                      activeTab === "Overview"
                        ? "border-primary-900 text-primary-900"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab("Application")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 ${
                      fontSizes["heading-5"]
                    } font-medium text-sm ${
                      activeTab === "Application"
                        ? "border-primary-900 text-primary-900"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Application
                  </button>
                </nav>
              </div>
            </div>
            <div className="mt-1">
              {activeTab === "Overview" && (
                <div>
                  <JobOverview
                    setActiveTab={setActiveTab}
                    jobDetail={jobDetail}
                  />
                </div>
              )}
              {activeTab === "Application" && renderApplicationForm()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateApplicationForm;
