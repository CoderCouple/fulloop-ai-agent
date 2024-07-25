import { UsersIcon } from "@heroicons/react/20/solid";
import { MapPinIcon } from "@heroicons/react/24/outline";
// import { setJobId } from "@src/client/redux/candidateSummarySlice";
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCandidateSummary } from "../api/API";
import b2bStore, { B2BRootState } from "../b2bStore";
import {
  setCandidateSummaries,
  setJobId,
} from "../Store/candidateSummarySlice";
import { useLocation } from "react-router-dom";
import { filterAndSortCandidates } from "./FilterSort/FilterAndSort";
import { setAnalytics } from "../Store/jobSlice";
import JobDetailComponent from "./JobListing/JobDetailComponent";
import { useTabPermissions } from "./WhiteList/Permission";
import { IconEnum } from "./const";

interface JobListProps {
  selectedIcon?: number;
  setSelectedIcon: (iconId: number) => void;
}

const GOD_MODE_JOB = "fulloop_job_1"

const JobList: React.FC<JobListProps> = ({ setSelectedIcon }) => {
  const client_redux = useSelector((state: B2BRootState) => state.client);

  const dispatch = useDispatch();

  const jobs = useSelector((state: B2BRootState) => state.job.jobDetails);

  const activeJobs = jobs.length;

  const [activeTab, setActiveTab] = useState("active");

  const { isGodModeOn } = useTabPermissions();
  let selectedJobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );

  useEffect(() => {
    selectedJobId = isGodModeOn ? GOD_MODE_JOB : selectedJobId;
  }, [])
  

  const jobClicked = jobs.find((job) => job.id === selectedJobId);

  const refreshScores = async (jobId?: string) => {
    try {
      const jobID = jobId ? jobId : selectedJobId;
      const summaries = await fetchCandidateSummary(jobID);
      dispatch(setCandidateSummaries(summaries));
      await new Promise((resolve) => setTimeout(resolve, 0));

      const state = b2bStore.getState();
      const analytics = state.candidateSummary.analytics;
      dispatch(setAnalytics({ jobId: jobID, analytics: analytics }));
      filterAndSortCandidates(
        dispatch,
        client_redux.candidateSummaries,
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

  const handleActiveJobClick = async (jobId: string) => {
    dispatch(setJobId(jobId));
    await refreshScores(jobId);
    console.log(jobId)
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      if (jobs.length > 0) {
        const initialJobId = selectedJobId;
        await refreshScores(initialJobId);
      }
    };
    fetchInitialData();
    dispatch(setJobId(selectedJobId));
  }, []);

  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/") {
      setSelectedIcon(IconEnum.ICON1);
    }
  });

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
                  selectedJobId === job.id
                    ? "border-primary-500"
                    : "hover:shadow-lg"
                }`}
                onClick={() => {
                  handleActiveJobClick(job.id);
                }}
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-4">
                    <div className="border rounded-md p-1 ">
                      <img
                        src={`${!isGodModeOn ? "/assets/ebay_icon.png" : "/assets/logo.png"} `}
                        // alt="ebay-icon"
                        className={`${!isGodModeOn ? "w-8 h-8" : "w-10 h-10 "} `}
                        // className="h-10 w-10"
                        // width={100}
                        // height={100}
                      />
                    </div>
                    <div>
                      <div className="font-bold text-lg">{job.jobTitle}</div>
                      <div className="flex gap-2 items-baseline">
                        <div className="text-md">{`${!isGodModeOn ? "eBay" : "Fulloop"} `}</div>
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
                            ? job.analytics.applied +
                              job.analytics.shortListed +
                              job.analytics.rejected +
                              job.analytics.reviewed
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
            <JobDetailComponent
              job={jobClicked}
              setSelectedIcon={setSelectedIcon}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default JobList;
