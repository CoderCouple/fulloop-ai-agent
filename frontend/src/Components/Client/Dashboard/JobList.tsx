import { EllipsisHorizontalIcon, UsersIcon } from "@heroicons/react/20/solid";

import {
  MapPinIcon,
  BriefcaseIcon,
  CalendarDaysIcon,
  FlagIcon,
} from "@heroicons/react/24/outline";
import StatusCard from "@src/Shared/StatusCard/StatusCard";
// import { setJobId } from "@src/client/redux/candidateSummarySlice";
import { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary, postBulkUpload } from "../api/API";
import { B2BRootState } from "../b2bStore";
import {
  setCandidateSummaries,
  setJobId,
} from "../Store/candidateSummarySlice";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import { setAnalytics } from "../Store/jobSlice";

interface JobListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const JobList: React.FC<JobListProps> = ({ setSelectedIcon }) => {
  const [bulkUploadJobId, setBulkUploadJobId] = useState<string | null>(null);
  const client_redux = useSelector((state: B2BRootState) => state.client);
  const navigate = useNavigate();

  const dispatch = useDispatch();

  const jobs = useSelector((state: B2BRootState) => state.job.jobDetails);
  const activeJobs = jobs.length;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleBulkUploadDropdown = (jobId: string) => {
    setBulkUploadJobId((prevJobId) => (prevJobId === jobId ? null : jobId));
    setIsOpen(!isOpen);
  };

  const handleBulkUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || !bulkUploadJobId) {
      alert("Cannot upload files");
      return;
    }
    try {
      const response = await postBulkUpload(bulkUploadJobId, files);
      console.log(response);
      if (response.result === "success") {
        alert("Files have been successfully uploaded");
        updateJobAppliedCount(bulkUploadJobId, files.length);
      }
    } catch (error) {
      console.log("Error", error);
      alert(error);
    } finally {
      // Reset state after upload
      setBulkUploadJobId(null);
      setIsOpen(false);
      // Clear the file input value to allow re-upload of the same file
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const updateJobAppliedCount = (jobId: string, count: number) => {
    const job = jobs.find((job) => job.id == jobId);
    if (job) {
      dispatch(
        setAnalytics({
          jobId: jobId,
          analytics: {
            ...job?.analytics,
            applied: Number(job.analytics.applied) + count,
          },
        })
      );
    }
  };

  const handleResumeBulkUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const [activeTab, setActiveTab] = useState("active");
  const jobIdCheck = useSelector(
    (state: B2BRootState) => state.candidateSummary
  );
  const [activeJobId, setActiveJobId] = useState(jobIdCheck.jobId);
  const selectedJobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );
  const analytics = useSelector(
    (state: B2BRootState) => state.candidateSummary.analytics
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setBulkUploadJobId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const jobClicked = jobs.find((job) => job.id === activeJobId);

  const refreshScores = async (jobId?: string) => {
    try {
      const jobID = jobId ? jobId : activeJobId;
      const summaries = await fetchCandidateSummary(jobID);
      console.log("Scores fetched successfully:", summaries);
      dispatch(setCandidateSummaries(summaries));
      dispatch(setAnalytics({ jobId: selectedJobId, analytics: analytics }));
      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
        "relevanceToJD",
        "No Condition",
        "",
        "",
        "ascending"
      );
      console.log(client_redux);
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  const handleJobClick = (jobId: string) => {
    navigate(PATHS.CANDIDATES_SUMMARY);
    dispatch(setJobId(jobId));
    setSelectedIcon(2);
    console.log(jobId);
    refreshScores(jobId);
  };
  const handleActiveJobClick = (jobId: string) => {
    setActiveJobId(jobId);
    dispatch(setJobId(jobId));
    refreshScores(jobId);
    console.log(jobId);
  };

  return (
    <div className="">
      <div className="flex justify-between pl-4 pr-8">
        {/* <div className="flex justify-center items-center">
          <h1 className="font-semibold text-xl ml-1">My Jobs</h1>
        </div>
        <div className="flex gap-4">
          <Button
            title="Add Job"
            className="bg-primary-700 hover:bg-primary-500"
            StartIcon={PlusCircleIcon}
            onClick={() => setSelectedIcon(3)}
          />
        </div> */}
      </div>
      <div className="flex justify-between mt-4 ml-8 mr-4">
        <div className="flex gap-8">
          <div
            className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
              activeTab === "active"
                ? "text-primary-700 border-b-1 border-primary-700"
                : "hover:text-primary-700"
            }`}
            onClick={() => {
              setActiveTab("active");
            }}
          >
            <span className="text-primary-700">{activeJobs} Active Jobs</span>
            {activeTab === "active" && (
              <span className="absolute -left-3 right-4 mx-auto -bottom-1 h-0.5 w-[125%] bg-primary-700"></span>
            )}
          </div>
          {/* <div
            className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
              activeTab === "archived"
                ? "text-primary-700 border-b-1 border-primary-700"
                : "hover:text-primary-700"
            }`}
            onClick={() => setActiveTab("archived")}
          >
            {archivedJobs} Archived Jobs
            {activeTab === "archived" && (
              <span className="absolute -left-3 right-0 mx-auto -bottom-1 h-0.5 w-[120%] bg-primary-700"></span>
            )}
          </div> */}
        </div>
        {/* <div>
          <Button
            title="Add Job"
            className="bg-primary-700 hover:bg-primary-500"
            StartIcon={PlusCircleIcon}
            onClick={() => setSelectedIcon(3)}
          />
        </div> */}
      </div>
      {activeJobs === 0 && activeTab === "active" && (
        <div className="mt-24 flex w-full">
          <div className="flex justify-center items-center mx-auto w-full bg-white-50 no-job">
            <div className="flex flex-col items-center">
              <img
                src="/assets/noActiveJob.jpeg"
                alt="No Active Jobs"
                className="h-72 -mt-4"
              />
              <h1 className="mt-2 font-semibold text-lg">Finding Candidate?</h1>
              <p>You don't have any active job, post a job and</p>
              <div>
                <p>find your candidate</p>
              </div>
              {/* <Button title="Post Now" className="px-20 rounded-xl mt-4"/> */}
              <button
                onClick={() => setSelectedIcon(3)}
                className="bg-primary-700 text-white-50 rounded-full px-20 py-1.5 mt-4 hover:bg-primary-600 transition-all duration-300"
              >
                Post Now
              </button>
            </div>
          </div>
        </div>
      )}

      {activeJobs > 0 && activeTab === "active" && (
        <div className="flex gap-4 items-center overflow-y-hidden scrollbar-hide h-screen">
          <div className="p-4 bg-gray-50 border rounded-lg h-full mt-8 ml-4 w-1/3 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700">
            {jobs.map((job, index) => (
              <div
                key={index}
                className={`p-4 mb-4 bg-white border rounded-lg shadow-md cursor-pointer hover:bg-gray-100 transition-all duration-300 ${
                  Number(activeJobId[4]) === index + 1
                    ? "border-primary-500"
                    : "hover:shadow-lg"
                }`}
                onClick={() => {
                  handleActiveJobClick(job.id);
                  setActiveJobId(job.id);
                }}
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-4">
                    <div className="border rounded-md p-1">
                      <img
                        src="/assets/ebay_icon.png"
                        alt="ebay-icon"
                        className="w-8 h-8"
                      />
                    </div>
                    <div>
                      <div className="font-bold text-lg">{job.jobTitle}</div>
                      <div className="flex gap-2 items-baseline">
                        <div className="text-md">eBay</div>
                        <div
                          className={`text-xs py-1  rounded-md ${
                            job.status === "Published"
                              ? "bg-green-100 text-green-600 px-5 font-bold"
                              : "bg-gray-200 text-gray-400 px-4"
                          }`}
                        >
                          {job.status.toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* <div
                    className="relative border border-gray-200 rounded-full p-1 hover:bg-primary-700 hover:text-white-50 transition-all duration-300"
                    onClick={() => toggleBulkUploadDropdown(job.id)}
                  >
                    <EllipsisHorizontalIcon className="w-6 h-6 text-gray-400 hover:text-white-50 transition-all duration-300" />
                    {bulkUploadJobId === job.id && (
                      <div className="absolute bg-white-50 shadow-lg rounded-lg mt-2 right-0 text-black-950 z-10 w-44 h-8 flex items-center justify-center border border-black-800">
                        <div
                          className="cursor-pointer hover:bg-gray-100"
                          onClick={() => {
                            handleResumeBulkUploadClick();
                            setBulkUploadJobId(null);
                          }}
                        >
                          Resume Bulk Upload
                        </div>
                      </div>
                    )}
                    <input
                      type="file"
                      multiple
                      accept="application/pdf"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleBulkUpload}
                    />
                  </div> */}
                </div>
                <div className="mb-2 text-gray-700 line-clamp-3">
                  {job.jobSummary}
                </div>
                <div className="flex flex-wrap mb-2 w-4/5">
                  <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                    {job.employmentType}
                  </span>
                  <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                    {job.workplaceType}
                  </span>
                  <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                    {job.role}
                  </span>
                  <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                    {job.workLevel}
                  </span>
                  {job.requiredSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="bg-gray-100 border px-2 py-1 m-1 rounded"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="flex items-center mb-1 border-b pb-4">
                  <MapPinIcon className="w-5 h-5 text-gray-400" />
                  <div className="text-gray-700 text-sm ml-1">
                    {job.location}
                  </div>
                  {/* <CurrencyDollarIcon className="w-5 h-5 ml-8 text-gray-400" />
                  <div className="text-sm ml-1">
                    <span className="text-black-1000 font-semibold">
                      {formatSalary(job.salary)}
                    </span>{" "}
                    <span className="text-gray-500">/ {job.frequency}</span>
                  </div> */}
                </div>

                <div className="flex flex-col">
                  <div className="flex justify-between items-center mt-4 w-[70%]">
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-green-100 p-2 flex justify-center items-center">
                        <UsersIcon className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">
                          {job.analytics.applied >= 0
                            ? job.analytics.applied
                            : "-"}
                        </span>
                        <span>Applied</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-yellow-100 p-2 flex justify-center items-center">
                        <img src="/assets/shortlisted_users_icon.svg" alt="" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">
                          {job.analytics.shortListed >= 0
                            ? job.analytics.shortListed
                            : "-"}
                        </span>
                        <span>Shortlisted</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-4 w-2/3">
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-purple-100 p-2 flex justify-center items-center">
                        <img src="/assets/interviewed_users_icon.png" alt="" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">
                          {job.analytics.reviewed >= 0
                            ? job.analytics.reviewed
                            : "-"}
                        </span>
                        <span>Reviewed</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-red-100 p-2 flex justify-center items-center">
                        <img src="/assets/rejected_users_icon.svg" alt="" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">
                          {job.analytics.rejected >= 0
                            ? job.analytics.rejected
                            : "-"}
                        </span>
                        <span>Rejected</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {jobClicked && (
            <div className="flex-1 p-4 bg-white-50 h-screen border rounded-lg mt-8 ml-4 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700">
              <div>
                <div className="flex justify-between mb-2">
                  <h2 className="text-2xl font-bold">{jobClicked.jobTitle}</h2>
                  <div className="flex gap-2 items-center">
                    {/* <button className="px-4 py-2 bg-primary-100 text-primary-700 font-bold rounded-md flex items-center gap-1 hover:bg-primary-700 hover:text-primary-100 transition duration-300">
                      Copy Link <DocumentDuplicateIcon className="w-6 h-6" />
                    </button> */}
                    {/* <select
                      defaultValue="Active"
                      className="px-4 py-2 border rounded-md bg-gray-100 cursor-pointer hover:bg-white-50 transition-all duration-300 outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Edit Job">Edit Job</option>
                      <option value="Archive">Archive</option>
                      <option value="Duplicate">Duplicate</option>
                    </select> */}
                    <div
                      ref={dropdownRef}
                      className="relative border border-gray-400 rounded-full p-1 hover:bg-primary-700 hover:text-white-50 transition-all duration-300 cursor-pointer"
                      onClick={() => toggleBulkUploadDropdown(jobClicked.id)}
                    >
                      <EllipsisHorizontalIcon className="w-6 h-6 text-gray-800 hover:text-white-50 transition-all duration-300" />
                      {bulkUploadJobId === jobClicked.id && isOpen && (
                        <div className="absolute bg-white-50 shadow-lg rounded-lg mt-2 right-0 text-black-950 z-10 w-44 h-8 flex items-center justify-center border border-black-800">
                          <div
                            className="cursor-pointer hover:bg-gray-100"
                            onClick={() => {
                              handleResumeBulkUploadClick();
                              setBulkUploadJobId(null);
                            }}
                          >
                            Resume Bulk Upload
                          </div>
                        </div>
                      )}
                      {/* Hidden file input */}
                      <input
                        type="file"
                        multiple
                        accept="application/pdf"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleBulkUpload}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center mb-4">
                  <MapPinIcon className="w-5 h-5 text-gray-400" />
                  <div className="text-gray-700 text-sm ml-1">
                    {jobClicked.location}
                  </div>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <StatusCard
                    bgColor="bg-green-100"
                    hoverColor="bg-green-300"
                    iconSrc="/assets/shortlisted_users_icon.svg"
                    count={jobClicked.analytics.applied}
                    label="Applied"
                    onClick={() => handleJobClick(jobClicked.id)}
                  />
                  <StatusCard
                    bgColor="bg-yellow-100"
                    hoverColor="bg-yellow-300"
                    iconSrc="/assets/shortlisted_users_icon.svg"
                    count={jobClicked.analytics.shortListed}
                    label="Shortlisted"
                    onClick={() => handleJobClick(jobClicked.id)}
                  />
                  <StatusCard
                    bgColor="bg-purple-100"
                    hoverColor="bg-purple-300"
                    iconSrc="/assets/interviewed_users_icon.png"
                    count={jobClicked.analytics.reviewed}
                    label="Reviewed"
                    onClick={() => handleJobClick(jobClicked.id)}
                  />
                  <StatusCard
                    bgColor="bg-red-100"
                    hoverColor="bg-red-300"
                    iconSrc="/assets/rejected_users_icon.svg"
                    count={jobClicked.analytics.rejected}
                    label="Rejected"
                    onClick={() => handleJobClick(jobClicked.id)}
                  />
                </div>
              </div>
              <div className=" bg-white-50 mt-8">
                <div className="border border-gray-200 rounded-md flex items-center justify-between">
                  <div className="flex flex-col p-4 gap-3">
                    <p className="text-gray-500">Experience</p>
                    <div className="flex gap-2 items-center">
                      <CalendarDaysIcon className="w-5 h-5 text-gray-400" />
                      <p className="font-semibold text-sm">
                        Minimum {jobClicked.yearsOfExperience} Years
                      </p>
                    </div>
                  </div>
                  <img src="/assets/divider.svg" alt="" className="h-12" />
                  <div className="flex flex-col p-4 gap-3">
                    <p className="text-gray-500">Work Level</p>
                    <div className="flex gap-2 items-center">
                      <FlagIcon className="w-5 h-5 text-gray-400" />
                      <p className="font-semibold text-sm">
                        {jobClicked.workLevel} Level
                      </p>
                    </div>
                  </div>

                  <img src="/assets/divider.svg" alt="" className="h-12" />

                  <div className="flex flex-col p-4 gap-3">
                    <p className="text-gray-500">Employee Type</p>
                    <div className="flex gap-2 items-center">
                      <BriefcaseIcon className="w-5 h-5 text-gray-400" />
                      <p className="font-semibold text-sm">
                        {jobClicked.employmentType} Job
                      </p>
                    </div>
                  </div>

                  <img src="/assets/divider.svg" alt="" className="h-12" />

                  {/* <div className="flex flex-col p-4 gap-3">
                    <p className="text-gray-500">Salary Offered</p>
                    <div className="flex gap-2 items-center">
                      <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
                      <p className="text-sm">
                        {" "}
                        <span className="font-semibold">
                          {formatSalary(jobClicked.salary)}
                        </span>{" "}
                        / {jobClicked.frequency}
                      </p>
                    </div>
                  </div> */}
                </div>
                <h3 className="text-xl font-semibold mb-2 mt-4">
                  Job Description
                </h3>
                <p className="text-gray-700 mb-4">{jobClicked.jobSummary}</p>

                <div className="flex flex-wrap mb-2 w-4/5">
                  <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                    {jobClicked.employmentType}
                  </span>
                  <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                    {jobClicked.role}
                  </span>
                  {jobClicked.requiredSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="bg-gray-100 border px-2 py-1 m-1 rounded-lg"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <h3 className="text-xl font-semibold mb-2">Requirements</h3>
                <ul className="list-none pl-6 text-gray-700">
                  {jobClicked.requirements.map((requirement, index) => (
                    <li key={index} className="custom-bullet">
                      {requirement}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobList;
