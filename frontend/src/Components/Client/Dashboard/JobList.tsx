import { UsersIcon } from "@heroicons/react/20/solid";
import { MapPinIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary, getJobDetailsApi } from "../api/API";
import { B2BRootState } from "../b2bStore";
import { setCandidateSummaries } from "../Store/candidateSummarySlice";
import { useLocation } from "react-router-dom";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import { setJobDetails, setJobId } from "../Store/jobSlice";
import JobDetailComponent from "./JobListing/JobDetailComponent";
import { useTabPermissions } from "./WhiteList/Permission";
import Button from "@src/Shared/Button/Button";
import AddNewJobComponent from "./JobListing/AddNewJobComponent/AddNewJobComponent";
import CompanyLogoSection from "../Common/CompanyLogoSection/CompanyLogoSection";
import { GOD_MODE_CLIENT_ID, IconEnum } from "./const";
import { getEmploymentType, getWorkplaceType } from "./utils";
import { setClientId } from "../Store/clientSlice";
import { useLocalStorageHook } from "./localStorageHook";
import { LayoutOffsets } from "../Common/GetScreenDimensions/const";
import { useDynamicHeight } from "../Common/GetScreenDimensions/GetScreenDimensions";
import useNavigation from "../Common/Navigation/Navigation";

interface JobListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const JobList: React.FC<JobListProps> = ({
  setSelectedIcon,
}) => {
  const client_redux = useSelector((state: B2BRootState) => state.client);

  const dispatch = useDispatch();

  const jobs = useSelector((state: B2BRootState) => state.job.jobDetails);

  let activeJobs = jobs.length;

  const [activeTab, setActiveTab] = useState("active");

  const { isGodModeOn } = useTabPermissions();
  const selectedJobRef = useRef<HTMLDivElement | null>(null);

  let selectedJobId = useSelector(
    (state: B2BRootState) => state.job.selectedJobId
  );

  const [addNewJob, setAddNewJob] = useState(false);

  let selectedClientId = useSelector(
    (state: B2BRootState) => state.client.client_id
  );

  useEffect(() => {
    selectedClientId = isGodModeOn ? GOD_MODE_CLIENT_ID : selectedClientId;
    dispatch(setClientId(selectedClientId));
    localStorage.setItem("clientId", selectedClientId);
    activeJobs = jobs.length;
  }, []);

  const handleAddNewJob = () => {
    setAddNewJob(!addNewJob);
    dispatch(setJobDetails(jobs));
    fetchJobDetails(isGodModeOn ? GOD_MODE_CLIENT_ID : selectedClientId);
  };

  const jobClicked = jobs.find((job) => job.jobId === selectedJobId);

  const refreshScores = async (jobId?: string) => {
    try {
      const jobID = jobId ? jobId : selectedJobId;
      const summaries = await fetchCandidateSummary(jobID);
      dispatch(setCandidateSummaries(summaries));
      await new Promise((resolve) => setTimeout(resolve, 0));

      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
        "relevanceToJD",
        "relevanceToJD",
        "No Condition",
        "",
        "",
        "ascending"
      );
    } catch (error) {
      console.error("Error generating scores:", error);
    }
  };

  useEffect(() => {
    if (selectedJobRef.current) {
      selectedJobRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedJobId]);

  useEffect(() => {
    fetchJobDetails(selectedClientId);
  }, []);

  const { setLocalStorageAndDispatch, getLocalStorageAndDispatch } =
    useLocalStorageHook();

  const { navigateToJobPage } = useNavigation();  

  const handleActiveJobClick = async (jobId: string) => {
    dispatch(setJobId(jobId));
    await refreshScores(jobId);
    setAddNewJob(false);
    setLocalStorageAndDispatch("jobID", jobId, dispatch, setJobId);
    navigateToJobPage(jobId)
  };

  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/") {
      setSelectedIcon(IconEnum.ICON1);
    }
  });

  const fetchJobDetails = async (clientId: string) => {
    try {
      const response = await getJobDetailsApi(clientId);
      await dispatch(setJobDetails(response.jobs));
      getLocalStorageAndDispatch("jobID", dispatch, setJobId);
      await refreshScores(selectedJobId);
    } catch (error) {
      console.error("Error fetching job details", error);
    }
  };

  const height = useDynamicHeight(LayoutOffsets.HeightOffset);

  return (
    <div className="relative mb-4">
      <div className="flex justify-between items-center pl-10 px-4 sticky top-0 bg-white-50 border-t-2">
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
            <span className="text-primary-700 border-b-2 pb-3 border-primary-700">
              {activeJobs} Active Jobs
            </span>
          </div>
        </div>

        <div className="mb-2">
          {!addNewJob ? (
            <Button
              title="Add New Job"
              className="bg-primary-700 hover:bg-primary-500 mt-3 transition-all duration-300"
              StartIcon={PlusCircleIcon}
              onClick={handleAddNewJob}
            />
          ) : (
            <div className="mt-10"></div>
          )}
        </div>
      </div>
      {addNewJob ? (
        <AddNewJobComponent setAddNewJob={setAddNewJob} />
      ) : (
        <>
          {activeJobs === 0 && activeTab === "active" && (
            <div className="mt-24 flex w-full">
              <div className="flex justify-center items-center mx-auto w-full bg-white-50 no-job">
                <div className="flex flex-col items-center">
                  <img
                    src="/assets/noActiveJob.jpeg"
                    alt="No Active Jobs"
                    className="h-72 -mt-4"
                  />
                  <h1 className="mt-2 font-semibold text-lg">
                    Finding Candidate?
                  </h1>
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
        </>
      )}

      {activeJobs > 0 && activeTab === "active" && !addNewJob && (
        <div
          style={{ height }}
          className="flex gap-4 items-center overflow-y-hidden scrollbar-hide h-screen mt-2"
        >
          <div className="p-4 bg-gray-50 border rounded-lg h-full  ml-4 w-1/3 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary-700">
            {jobs.map((job, index) => (
              <div
                key={index}
                ref={selectedJobId === job.jobId ? selectedJobRef : null}
                className={`p-4 mb-4 bg-white border rounded-lg shadow-md cursor-pointer hover:bg-gray-100 transition-all duration-300 ${
                  selectedJobId === job.jobId
                    ? "border-primary-500 border-2"
                    : "hover:shadow-lg"
                }`}
                onClick={() => {
                  handleActiveJobClick(job.jobId);
                }}
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-4">
                    <div>
                      <CompanyLogoSection isGodModeOn={isGodModeOn} />
                    </div>
                    <div>
                      <div className="font-bold text-lg">{job.title}</div>
                      <div className="flex gap-2 items-baseline">
                        <div className="text-md">{`${
                          !isGodModeOn ? "eBay" : "Fulloop"
                        } `}</div>
                        <div
                          className={`text-xs py-1  rounded-md ${
                            job?.status === "Published"
                              ? "bg-green-100 text-green-600 px-5 font-bold"
                              : "bg-gray-200 text-gray-400 px-4"
                          }`}
                        >
                          {job?.status.toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mb-2 text-gray-700 line-clamp-3">
                  {job?.jobDescription}
                </div>
                <div className="flex flex-wrap mb-2 w-4/5">
                  {job.employmentType && (
                    <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                      {getEmploymentType(job?.employmentType)}
                    </span>
                  )}
                  {job.workplaceType && (
                    <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                      {getWorkplaceType(job?.workplaceType)}
                    </span>
                  )}
                  {job.role && (
                    <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                      {job?.role}
                    </span>
                  )}
                  {job.workLevel && (
                    <span className="bg-gray-100 border px-2 py-1 m-1 rounded-lg">
                      {job?.workLevel}
                    </span>
                  )}
                  {!!job.requiredSkills &&
                    job.requiredSkills?.map((skill, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 border px-2 py-1 m-1 rounded"
                      >
                        {skill}
                      </span>
                    ))}
                </div>
                {(job.location.city ||
                  job.location.state ||
                  job.location.country) && (
                  <div className="flex items-center mb-1 border-b pb-4">
                    <MapPinIcon className="w-5 h-5 text-gray-400" />
                    <div className="text-gray-700 text-sm ml-1">
                      {job.location.city && (
                        <span>{job.location.city + ", "}</span>
                      )}
                      {job.location.state && (
                        <span>{job.location.state + ", "}</span>
                      )}
                      {job.location.country && (
                        <span>{job.location.country}</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-col">
                  <div className="flex justify-between items-center mt-4 w-[80%]">
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-green-100 p-2 flex justify-center items-center">
                        <UsersIcon className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">
                          {job.statistics.applied >= 0
                            ? job.statistics.applied
                            : "-"}
                        </span>
                        <span>Applied</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-purple-100 p-2 flex justify-center items-center">
                        <UsersIcon className="w-6 h-6 text-purple-600" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">
                          {job.statistics.preScreenCompleted >= 0
                            ? job.statistics.preScreenCompleted
                            : "-"}
                        </span>
                        <span>Screened</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-4 w-[82%]">
                    <div className="flex gap-2">
                      <div className="border rounded-md bg-red-100 p-2 flex justify-center items-center">
                        <UsersIcon className="w-6 h-6 text-red-600" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">
                          {job.statistics.codingInterviewCompleted >= 0
                            ? job.statistics.codingInterviewCompleted
                            : "-"}
                        </span>
                        <span>Interviewed</span>
                      </div>
                    </div>
                    <div className="flex">
                      <div className="border rounded-md bg-yellow-100 p-2 flex justify-center items-center">
                        <UsersIcon className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div className="flex flex-col ml-2">
                        <span className="font-bold">
                          {job.statistics.shortlisted >= 0
                            ? job.statistics.shortlisted
                            : "-"}
                        </span>
                        <span className="">Shortlisted</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {jobClicked && !addNewJob && (
            <JobDetailComponent
              job={jobClicked}
              setSelectedIcon={setSelectedIcon}
            />
          )}
          {/* {addNewJob && <AddNewJobComponent setAddNewJob={setAddNewJob} />} */}
        </div>
      )}
    </div>
  );
};

export default JobList;
