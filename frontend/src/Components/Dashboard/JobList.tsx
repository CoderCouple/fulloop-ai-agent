import {
  ChevronRightIcon,
  EllipsisHorizontalIcon,
  // @ts-ignore
  EllipsisVerticalIcon,
  UsersIcon,
} from "@heroicons/react/20/solid";

import {
  CurrencyDollarIcon,
  DocumentDuplicateIcon,
  // @ts-ignore
  MapIcon,
  MapPinIcon,
  PlusCircleIcon,
  // @ts-ignore
  UserMinusIcon,
  // @ts-ignore
  UserIcon,
  // @ts-ignore
  FlagIcon,
  BriefcaseIcon,
} from "@heroicons/react/24/outline";
import Button from "@src/Shared/Button/Button";
import StatusCard from "@src/Shared/StatusCard/StatusCard";
import { postBulkUpload } from "@src/api/B2BAPI";
import { B2BRootState } from "@src/app/b2bStore";
import { JobDetails } from "@src/app/b2bRedux/jobSlice";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

interface JobListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const JobList: React.FC<JobListProps> = ({ setSelectedIcon }) => {
  const initialJobsData = [
    {
      id: "123",
      jobTitle: "Software Engineer",
      status: "Published",
      jobSummary:
        "Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months.",
      employmentType: "Full-Time",
      requiredSkills: ["JavaScript", "React", "Node.js"],
      workplaceType: "Hybrid",
      role: "Full Stack",
      workLevel: "Mid Level",
      location: "California, USA",
      salary: 120000,
      frequency: "Yearly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 3,
      postTime: 4,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
        "Strong communication and Analytical skills.",
      ],
    },
    {
      id: "1",
      jobTitle: "Backend Developer",
      status: "Draft",
      jobSummary:
        "Work on server-side logic and database management. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology.",
      employmentType: "Full-Time",
      requiredSkills: ["Python", "Django", "PostgreSQL"],
      workplaceType: "Remote",
      role: "Backend",
      workLevel: "Senior",
      location: "California, USA",
      salary: 140000,
      frequency: "Yearly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 5,
      postTime: 6,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
      ],
    },
    {
      id: "2",
      jobTitle: "Frontend Developer",
      status: "Published",
      jobSummary:
        "Create and optimize UI components. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology.",
      employmentType: "Contract",
      requiredSkills: ["HTML", "CSS", "JavaScript"],
      workplaceType: "On-Site",
      role: "Frontend",
      workLevel: "Junior",
      location: "California, USA",
      salary: 60000,
      frequency: "Yearly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 1,
      postTime: 2,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
      ],
    },
    {
      id: "3",
      jobTitle: "DevOps Engineer",
      status: "Published",
      jobSummary:
        "Manage infrastructure and CI/CD pipelines. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology.",
      employmentType: "Full-Time",
      requiredSkills: ["AWS", "Docker", "Kubernetes"],
      workplaceType: "Hybrid",
      role: "Backend",
      workLevel: "Mid Level",
      location: "California, USA",
      salary: 130000,
      frequency: "Yearly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 3,
      postTime: 4,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
      ],
    },
    {
      id: "4",
      jobTitle: "Data Scientist",
      status: "Draft",
      jobSummary:
        "Analyze and interpret complex data. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology.",
      employmentType: "Internship",
      requiredSkills: ["Python", "R", "SQL"],
      workplaceType: "Remote",
      role: "Backend",
      workLevel: "Junior",
      location: "California, USA",
      salary: 3000,
      frequency: "Monthly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 1,
      postTime: 1,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
      ],
    },
    {
      id: "5",
      jobTitle: "Full Stack Developer",
      status: "Published",
      jobSummary:
        "Build and maintain both frontend and backend of applications. Develop and maintain web applications. We will start with 20 hours per week and we might extend to full time after 2-3 months. We will start with 20 hours per week and we might extend to full time after 2-3 months. First project is on financial instruments with blockchain as backend technology.",
      employmentType: "Part-Time",
      requiredSkills: ["JavaScript", "Node.js", "React"],
      workplaceType: "On-Site",
      role: "Full Stack",
      workLevel: "Mid Level",
      location: "California, USA",
      salary: 70000,
      frequency: "Yearly",
      applied: 0,
      shortlisted: 0,
      interviewed: 0,
      rejected: 0,
      yearsOfExperience: 3,
      postTime: 3,
      requirements: [
        "Strong communication and Analytical skills.",
        "Ability to work in team in diverse/multiple stakeholder environment.",
        "Experience and desire to work in a Global delivery environment.",
        "Work with Client lead and other team members in development of very key application.",
        "Collaborate with cross-functional teams to define, design and deliver new features.",
        "Unit-testing of code for robustness, including edge cases and usability.",
        "Experience and desire to work in a Global delivery environment.",
      ],
    },
  ];
  // @ts-ignore

  const [activeJobs, setActiveJobs] = useState(initialJobsData.length);
  // @ts-ignore
  const [bulkUploadJobId, setBulkUploadJobId] = useState<string | null>(null);
  const client_redux = useSelector((state: B2BRootState) => state.client);
  console.log(client_redux);

  const [jobsData, setJobsData] = useState<JobDetails[]>([]);

  // useEffect(() => {
  //   setJobsData(jobDetails);
  // }, [jobDetails]);
  //console.log(jobDetails);
  const [jobs, setJobs] = useState(client_redux.jobDetails);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {}, [jobs]);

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
    setJobs((prevJobs) =>
      prevJobs.map((job) =>
        job.id === jobId
          ? { ...job, applied: Number(job.applied) + count }
          : job
      )
    );
  };

  const handleResumeBulkUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // @ts-ignore
  const [archivedJobs, setArchivedJobs] = useState(0);
  const [activeTab, setActiveTab] = useState("active");

  const [activeJobId, setActiveJobId] = useState("123");
  // @ts-ignore

  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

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

  const formatSalary = (salary: number) => {
    return salary.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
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
            onClick={() => setActiveTab("active")}
          >
            <span className="text-primary-700">{activeJobs} Active Jobs</span>
            {activeTab === "active" && (
              <span className="absolute -left-3 right-4 mx-auto -bottom-1 h-0.5 w-[125%] bg-primary-700"></span>
            )}
          </div>
          <div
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
          </div>
        </div>
        <div>
          <Button
            title="Add Job"
            className="bg-primary-700 hover:bg-primary-500"
            StartIcon={PlusCircleIcon}
            onClick={() => setSelectedIcon(3)}
          />
        </div>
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
      {/*Job Lists */}
      {activeJobs > 0 && activeTab === "active" && (
        <div className="flex gap-4 items-center overflow-y-hidden scrollbar-hide h-screen">
          <div className="p-4 bg-gray-50 border rounded-lg h-full mt-8 ml-4 w-1/3 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700">
            {jobs.map((job, index) => (
              <div
                key={index}
                className={`p-4 mb-4 bg-white border rounded-lg shadow-md cursor-pointer hover:bg-gray-100 transition-all duration-300 ${
                  Number(activeJobId) === index
                    ? "border-primary-500"
                    : "hover:shadow-lg"
                }`}
                onClick={() => setActiveJobId(job.id)}
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-4">
                    <div className="border-2 border-primary-700 rounded-sm">
                      <img
                        src="/assets/prepto_icon.svg"
                        alt="Prepto Icon"
                        className="w-8 h-8"
                      />
                    </div>
                    <div>
                      <div className="font-bold text-lg">{job.jobTitle}</div>
                      <div className="flex gap-2 items-baseline">
                        <div className="text-md">Prepto</div>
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
                  {job.requiredSkills.slice(0, 1).map((skill, index) => (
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
                  <CurrencyDollarIcon className="w-5 h-5 ml-8 text-gray-400" />
                  <div className="text-sm ml-1">
                    <span className="text-black-1000 font-semibold">
                      {formatSalary(job.salary)}
                    </span>{" "}
                    <span className="text-gray-500">/ {job.frequency}</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <div className="flex justify-between items-center mt-4 w-[70%]">
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-green-100 p-2 flex justify-center items-center">
                        <UsersIcon className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">{job.applied}</span>
                        <span>Applied</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-yellow-100 p-2 flex justify-center items-center">
                        <img src="/assets/shortlisted_users_icon.svg" alt="" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">{job.shortlisted}</span>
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
                        <span className="font-bold">{job.interviewed}</span>
                        <span>Interviewed</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-red-100 p-2 flex justify-center items-center">
                        <img src="/assets/rejected_users_icon.svg" alt="" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">{job.rejected}</span>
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
                    <button className="px-4 py-2 bg-primary-100 text-primary-700 font-bold rounded-md flex items-center gap-1 hover:bg-primary-700 hover:text-primary-100 transition duration-300">
                      Copy Link <DocumentDuplicateIcon className="w-6 h-6" />
                    </button>
                    <select
                      defaultValue="Active"
                      className="px-4 py-2 border rounded-md bg-gray-100 cursor-pointer hover:bg-white-50 transition-all duration-300 outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Edit Job">Edit Job</option>
                      <option value="Archive">Archive</option>
                      <option value="Duplicate">Duplicate</option>
                    </select>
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
                    {jobClicked.location} &bull; Posted {jobClicked.postTime}{" "}
                    hours ago
                  </div>
                </div>

                {/* Applied Interviewed Shortlisted Rejected */}

                <div className="flex justify-between items-center mb-4">
                  <div
                    className="gap-2 border rounded-md bg-green-100 p-2 flex justify-center items-center cursor-pointer hover:bg-green-300 transition-all duration-300"
                    onClick={() => setSelectedIcon(2)}
                  >
                    <div className="border bg-white-50 rounded-md p-2">
                      <UsersIcon className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold">{jobClicked.applied}</span>
                      <span>Applied</span>
                    </div>
                    <ChevronRightIcon className="w-5 h-5 text-gray-400 ml-8" />
                  </div>
                  <StatusCard
                    bgColor="bg-yellow-100"
                    hoverColor="bg-yellow-300"
                    iconSrc="/assets/shortlisted_users_icon.svg"
                    count={jobClicked.shortlisted}
                    label="Shortlisted"
                    onClick={() => setSelectedIcon(2)}
                  />
                  <StatusCard
                    bgColor="bg-purple-100"
                    hoverColor="bg-purple-300"
                    iconSrc="/assets/interviewed_users_icon.png"
                    count={jobClicked.interviewed}
                    label="Interviewed"
                    onClick={() => setSelectedIcon(2)}
                  />
                  <StatusCard
                    bgColor="bg-red-100"
                    hoverColor="bg-red-300"
                    iconSrc="/assets/rejected_users_icon.svg"
                    count={jobClicked.rejected}
                    label="Rejected"
                    onClick={() => setSelectedIcon(2)}
                  />
                </div>
              </div>
              {/* Experience Work Level, .... */}
              <div className=" bg-white-50 mt-8">
                <div className="border border-gray-200 rounded-md flex items-center gap-8">
                  <div className="flex flex-col p-4 gap-3">
                    <p className="text-gray-500">Experience</p>
                    <div className="flex gap-2 items-center">
                      <img src="/assets/user_tick_experience.svg" alt="" />
                      <p className="font-semibold text-sm">
                        Minimum {jobClicked.yearsOfExperience} Years
                      </p>
                    </div>
                  </div>
                  <img src="/assets/divider.svg" alt="" className="h-12" />
                  <div className="flex flex-col p-4 gap-3">
                    <p className="text-gray-500">Work Level</p>
                    <div className="flex gap-2 items-center">
                      <img src="/assets/flag_workLevel.svg" alt="" />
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

                  <div className="flex flex-col p-4 gap-3">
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
                  </div>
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
                  {jobClicked.requiredSkills.slice(0, 5).map((skill, index) => (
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
