import clsx from "clsx";
import { useEffect, useState } from "react";
import ChooseLanguage from "./ChooseLanguage";
import Spinner from "@src/Shared/Spinner/Spinner";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/20/solid";
import { useUser, useSession } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import {
  CANDIDATE_HOME_SCREEN_TABS,
  CLIENT_ID,
  InterviewTypes,
  PATHS,
} from "@src/Shared/const";
import { useDispatch } from "react-redux";
import {
  setCandidateId,
  setJobId,
  updateClerkUserInfo,
} from "@src/store/features/userSlice";
import {
  setInterviewCodeInSlice,
  setInterviewStatus,
  setSessionId,
  updateInterviewType,
} from "@src/store/features/sessionSlice";
import { logEvents } from "@src/firebase/service/TelemetryService";
import { createSession } from "@src/firebase/service/SessionService";
import { useSelector } from "react-redux";
import { IRootState } from "@src/store/store";
import usePreptor from "../common/Preptor/Preptor2";
import useFirebase from "@src/firebase/hooks/UseFirebase";
import { applyCode } from "@src/firebase/service/PromoService";
import Button from "@src/Shared/Button/Button";
import {
  getCandidateDetails,
  getCandidateInterviewDetails,
  postCandidateResume,
  startInterviewApi,
} from "../common/API";
import { INTERVIEW_STATUS } from "../Prescreen/Const";
import QuestionSelection from "./QuestionSelection";
import { isGodMode } from "@src/Components/Client/Dashboard/WhiteList/WhiteList";
import { fontSizes } from "@src/Shared/fontSizes";
import {
  getInterviewCodesAndStatusApi,
  getJobDetailsApi,
} from "@src/Components/Client/api/API";
import FileUploadCard from "@src/Shared/FileUploadCard/FileUploadCard";
import { setJobDetails } from "@src/Components/Client/Store/jobSlice";
import JobTemplateDropdown from "@src/Shared/JobTemplateDropdown/JobTemplateDropdown";
import JobOverview from "@src/Components/CandidateApplication/Pages/JobOverview";
import useNavigation from "@src/Components/Client/Common/Navigation/Navigation";
import { JobDetails } from "@src/store/features/jobSlice";

const Tabs = {
  [CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW]: "Resume Review",
  [CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW]: "Pre-Screening",
  [CANDIDATE_HOME_SCREEN_TABS.CODING]: "Coding",
  [CANDIDATE_HOME_SCREEN_TABS.FEEDBACK]: "Feedback",
};

const InterviewStart = () => {
  const [currentTab, setCurrentTab] = useState(
    CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW
  );
  const { user } = useUser();
  const session = useSession();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [interviewCode, setInterviewCode] = useState("");
  const [preScreenInterviewCode, setPreScreenInterviewCode] = useState("");
  const { startInterview, questionBank } = usePreptor();
  const [codingCodeValidateResp, setCodingCodeValidateResp] = useState({
    message: "",
    isCodingCodeValid: false,
    isRun: false,
  });
  const [preScreenCodeValidateResp, setIsPreScreenCodeValid] = useState({
    message: "",
    isPreScreenCodeValid: false,
    isRun: false,
  });
  const candidateId = useSelector(
    (state: IRootState) => state.user.candidateId
  );
  let currentInterviewCode = useSelector(
    (state: IRootState) => state.session.interviewCode
  );
  let currentInterviewStatus = useSelector(
    (state: IRootState) => state.session.interviewStatus
  );
  let interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  const { registerNewUser } = useFirebase();
  const [firstEffectDone, setFirstEffectDone] = useState(false);
  const language = useSelector((state: IRootState) => state.session.language);
  const showInterviewStart = window.innerWidth < 1280;
  const [resume, setResume] = useState<File | null>(null);
  const [isApplicationSubmitted, setIsApplicationSubmitted] = useState(false);
  const [jobDetails, setJob] = useState<JobDetails[] | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const { navigateToIndividualCandidateSummaryPage } = useNavigation();
  useEffect(() => {
    //console.log("Running first effect");
    dispatch(
      updateClerkUserInfo({
        id: user?.id || "",
        email: user?.primaryEmailAddress?.emailAddress || "",
        name: user?.fullName || "",
        phoneNo: user?.primaryPhoneNumber?.phoneNumber || "",
        profilePic: user?.imageUrl || "",
      })
    );
    dispatch(setSessionId(session.session?.id!));
    setTimeout(() => {
      setFirstEffectDone(true); // Update the state to indicate completion
    }, 100);
  }, []);

  //Second useEffect that depends on the first
  useEffect(() => {
    if (firstEffectDone) {
      createSession(user?.id!, session.session?.id!);
      registerNewUser(user);
      //saveState("useEffect - InterviewStart");
    }
  }, [firstEffectDone]); // This runs when firstEffectDone or data changes

  const [loading, setLoading] = useState(false);
  const isCodingCodeInvalid = codingCodeValidateResp.isRun
    ? !codingCodeValidateResp?.isCodingCodeValid
    : true;
  const isPreScreenCodeInvalid = preScreenCodeValidateResp.isRun
    ? !preScreenCodeValidateResp?.isPreScreenCodeValid
    : true;
  //@ts-ignore
  const isButtonDisabled =
    (currentTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW
      ? isCodingCodeInvalid || !user?.id
      : false) || !(language.id > 0);

  const email = user?.primaryEmailAddress?.emailAddress || "";

  const onStartClick = async () => {
    setLoading(true);
    if (
      currentTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW &&
      user?.id
    ) {
      applyCode(interviewCode, user?.id);
    }
    try {
      if (currentTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW) {
        await startInterviewApi(candidateId, currentInterviewCode);
        navigate(
          `${PATHS.QUESTION}?jobId=${selectedJobId}&candidateId=${candidateId}`
        );
      } else {
        await startInterview();
        await startInterviewApi(candidateId, currentInterviewCode);
        navigate(
          `${PATHS.HOME}?jobId=${selectedJobId}&candidateId=${candidateId}`
        );
      }
    } catch (error) {
      console.error("Error while starting the interview.");
    }

    setLoading(false);
    const event = {
      name: "Start Interview",
      type: "BUTTON_CLICK",
      timestamp: new Date().toISOString(),
      details: `Button with title Start Interview  was clicked.`,
    };
    logEvents(event, session.session?.id!);
  };

  const onClickVerifyCode = async (interviewCode: string) => {
    // const response = await validateCode(interviewCode);
    // setCodingCodeValidateResp({ ...response, isRun: true });
    setIsPreScreenCodeValid({
      message: "",
      isPreScreenCodeValid: false,
      isRun: false,
    });
    setCodingCodeValidateResp({
      message: "",
      isCodingCodeValid: false,
      isRun: false,
    });
    try {
      const response = await getCandidateInterviewDetails(interviewCode);
      dispatch(setCandidateId(response.candidateId));
      dispatch(setJobId(response.jobId));
      dispatch(setInterviewStatus(response.status));
      dispatch(setInterviewCodeInSlice(interviewCode));
      if (response.interviewType === InterviewTypes.SCREENING_INTERVIEW) {
        dispatch(updateInterviewType(InterviewTypes.SCREENING_INTERVIEW));
        interviewType = InterviewTypes.SCREENING_INTERVIEW;
      } else if (response.interviewType === InterviewTypes.CODING) {
        dispatch(updateInterviewType(InterviewTypes.CODING));
        interviewType = InterviewTypes.CODING;
      }
      if (
        currentTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW &&
        interviewType === InterviewTypes.SCREENING_INTERVIEW &&
        currentInterviewStatus !== INTERVIEW_STATUS.INTERVIEW_ENDED
      ) {
        setIsPreScreenCodeValid({
          message: "",
          isRun: true,
          isPreScreenCodeValid: true,
        });
      } else if (
        currentTab === CANDIDATE_HOME_SCREEN_TABS.CODING &&
        interviewType === InterviewTypes.CODING &&
        currentInterviewStatus !== INTERVIEW_STATUS.INTERVIEW_ENDED
      ) {
        setCodingCodeValidateResp({
          message: "",
          isRun: true,
          isCodingCodeValid: true,
        });
      }
    } catch (error) {
      setIsPreScreenCodeValid({
        isRun: true,
        message: "Code invalid",
        isPreScreenCodeValid: false,
      });
      setCodingCodeValidateResp({
        isRun: true,
        message: "Code invalid",
        isCodingCodeValid: false,
      });
    }
  };

  const handleFileUpload = (file: File) => {
    setResume(file);
  };

  const handleResumeSubmit = async () => {
    try {
      if (!isApplicationSubmitted && candidateId && resume && selectedJobId) {
        await postCandidateResume(selectedJobId, candidateId, resume);
        setIsApplicationSubmitted(true);
        alert("Resume submitted successfully");
      }
    } catch (error) {
      setIsApplicationSubmitted(false);
      alert("Error submitting the resume");
    }
  };

  const getInterviewCode = async () => {
    if (selectedJobId && candidateId) {
      const response = await getInterviewCodesAndStatusApi(
        selectedJobId,
        candidateId
      );
      response.interviews.find((interview) => {
        if (interview.interviewType === InterviewTypes.SCREENING_INTERVIEW) {
          setPreScreenInterviewCode(interview.interviewCode);
          onClickVerifyCode(interview.interviewCode);
        } else if (interview.interviewType === InterviewTypes.CODING) {
          setInterviewCode(interview.interviewCode);
          onClickVerifyCode(interview.interviewCode);
        }
      });
    }
  };

  const fetchJob = async () => {
    const response = await getJobDetailsApi(CLIENT_ID);
    setJob(response.jobs);
    dispatch(setJobDetails(response.jobs));
    if (response.jobs && response.jobs.length > 0) {
      setSelectedJobId(response.jobs[0].jobId);
    }
  };

  const fetchCadidateDetails = async () => {
    try {
      if (user?.id) {
        const response = await getCandidateDetails(user?.id);
        dispatch(setCandidateId(response.candidateId));
        console.log(JSON.stringify(response));
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchCadidateDetails();
    fetchJob();
  }, []);

  useEffect(() => {
    if (currentTab === CANDIDATE_HOME_SCREEN_TABS.FEEDBACK && selectedJobId) {
      navigateToIndividualCandidateSummaryPage(candidateId, selectedJobId);
    }
    if (
      currentTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW ||
      currentTab === CANDIDATE_HOME_SCREEN_TABS.CODING
    ) {
      getInterviewCode();
    }
  }, [selectedJobId, candidateId, currentTab]);

  return (
    <>
      {showInterviewStart ? (
        <div className="h-[70vh] flex justify-center items-center text-xl font-semibold">
          Please login from your computer
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow m-20 bg-white-50">
          <div className="px-8 py-8 mt-2">
            <div className="pb-10 flex justify-center">
              <nav className="-mb-px flex items-center xl:pl-12 w-full max-w-7xl rounded-full">
                {Object.entries(Tabs).map(([tab_enum, tab_name], index) => (
                  <div
                    key={tab_name}
                    className={clsx(
                      "flex items-center w-3/12 text-nowrap",
                      currentTab === tab_enum
                        ? "text-primary-800"
                        : "text-gray-500",
                      index !== Object.keys(Tabs).length - 1
                        ? "xl:before:mx-8 after:bg-primary-200 after:mx-4 xl:after:mx-8"
                        : "",
                      "cursor-pointer"
                    )}
                    onClick={() =>
                      setCurrentTab(tab_enum as CANDIDATE_HOME_SCREEN_TABS)
                    }>
                    <div
                      className={`${fontSizes["heading-5"]} font-medium flex items-center`}>
                      <span
                        className={clsx(
                          "w-6 h-6 flex justify-center items-center mr-3 lg:w-14 lg:h-14 rounded-full",
                          fontSizes["heading-5"],
                          currentTab === tab_enum
                            ? "bg-primary-800 text-white-50"
                            : "bg-primary-100 text-gray-500"
                        )}>
                        {index + 1}
                      </span>
                      {tab_name}
                    </div>
                  </div>
                ))}
              </nav>
            </div>

            <div className="mt-4 flex justify-center mb-4">
              {currentTab === CANDIDATE_HOME_SCREEN_TABS.CODING && (
                <iframe
                  width="800"
                  height="450"
                  src="https://www.youtube.com/embed/eUmPAPtzdOw?autoplay=1"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Embedded youtube"
                />
              )}
              {currentTab ===
                CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW && (
                <iframe
                  width="800"
                  height="450"
                  src="https://www.youtube.com/embed/zCouUNnFL-k?autoplay=1"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Embedded youtube"
                />
              )}
            </div>
            <div className="flex justify-end">
              <div className="w-3/6">
                {currentTab ===
                  CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW && (
                  <>
                    <div className="mt-9 flex gap-4">
                      <div className="relative mt-2 rounded-md flex w-full flex-col">
                        <input
                          type="email"
                          name="email"
                          className={clsx(
                            "block w-full rounded-md outline-black-100 ring-black-100 ring-1 outline-2 border-0 px-1.5 py-1.5 pr-10",
                            {
                              "text-red-900 ring-red-300 ring-1 placeholder:text-red-300 focus:ring-1 focus:ring-inset focus:ring-red-500":
                                isPreScreenCodeInvalid &&
                                preScreenCodeValidateResp.isRun,
                              "ring-1 ring-inset ring-green-400 placeholder:text-green-400 focus:ring-1 focus:ring-inset focus:ring-green-500":
                                !isPreScreenCodeInvalid &&
                                !!preScreenInterviewCode &&
                                preScreenCodeValidateResp.isRun,
                            }
                          )}
                          placeholder="Enter your interview code"
                          onChange={(e) =>
                            setPreScreenInterviewCode(e.target.value)
                          }
                          value={preScreenInterviewCode}
                        />
                        {isPreScreenCodeInvalid &&
                          preScreenCodeValidateResp.isRun && (
                            <div className="pointer-events-none absolute -top-10 inset-y-0 right-0 flex items-center pr-3 pb-7">
                              <ExclamationCircleIcon
                                className="h-5 w-5 text-red-500"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                        {!isPreScreenCodeInvalid &&
                          !!preScreenInterviewCode &&
                          preScreenCodeValidateResp.isRun && (
                            <div className="pointer-events-none absolute -top-10 inset-y-0 right-0 flex items-center pr-3 pb-7">
                              <CheckCircleIcon className="h-5 w-5 text-green-400" />
                            </div>
                          )}

                        <div
                          className={clsx(
                            "mt-2 text-sm  flex justify-start",
                            isPreScreenCodeInvalid
                              ? "text-red-600"
                              : "text-green-600"
                          )}
                          id="email-error">
                          {preScreenCodeValidateResp.message}
                        </div>
                      </div>
                      <div>
                        <div>
                          <Button
                            title="Verify Code"
                            className="h-9 w-40 mt-2 justify-center"
                            onClick={() =>
                              onClickVerifyCode(preScreenInterviewCode)
                            }
                          />
                        </div>
                        <div className="ml-auto w-full mt-8">
                          <button
                            type="button"
                            className="bg-main-color-900 gap-2 w-full inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400"
                            disabled={
                              !preScreenCodeValidateResp?.isPreScreenCodeValid
                            }
                            onClick={onStartClick}>
                            {loading ? (
                              <>
                                <Spinner />
                                Loading
                              </>
                            ) : (
                              "Start Interview"
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {currentTab === CANDIDATE_HOME_SCREEN_TABS.CODING && (
                <>
                  <ChooseLanguage />
                  {isGodMode(email) && (
                    <QuestionSelection questionBank={questionBank} />
                  )}
                  <div className="mt-9 flex gap-4">
                    <div className="relative mt-2 rounded-md flex w-full flex-col">
                      <input
                        type="email"
                        name="email"
                        className={clsx(
                          "block w-full rounded-md outline-black-100 ring-black-100 ring-1 outline-2 border-0 px-1.5 py-1.5 pr-10",
                          {
                            "text-red-900 ring-red-300 ring-1 placeholder:text-red-300 focus:ring-1 focus:ring-inset focus:ring-red-500":
                              isCodingCodeInvalid &&
                              codingCodeValidateResp.isRun,
                            "ring-1 ring-inset ring-green-400 placeholder:text-green-400 focus:ring-1 focus:ring-inset focus:ring-green-500":
                              !isCodingCodeInvalid &&
                              !!interviewCode &&
                              codingCodeValidateResp.isRun,
                          }
                        )}
                        placeholder="Enter your interview code"
                        onChange={(e) => setInterviewCode(e.target.value)}
                        value={interviewCode}
                      />
                      {isCodingCodeInvalid && codingCodeValidateResp.isRun && (
                        <div className="pointer-events-none absolute -top-10 inset-y-0 right-0 flex items-center pr-3 pb-7">
                          <ExclamationCircleIcon
                            className="h-5 w-5 text-red-500"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                      {!isCodingCodeInvalid &&
                        !!interviewCode &&
                        codingCodeValidateResp.isRun && (
                          <div className="pointer-events-none absolute -top-10 inset-y-0 right-0 flex items-center pr-3 pb-7">
                            <CheckCircleIcon className="h-5 w-5 text-green-400" />
                          </div>
                        )}

                      <div
                        className={clsx(
                          "mt-2 text-sm  flex justify-start",
                          isCodingCodeInvalid
                            ? "text-red-600"
                            : "text-green-600"
                        )}
                        id="email-error">
                        {codingCodeValidateResp.message}
                      </div>
                    </div>
                    <div>
                      <div>
                        <Button
                          title="Verify Code"
                          className="h-9 w-40 mt-2 justify-center"
                          onClick={() => onClickVerifyCode(interviewCode)}
                        />
                      </div>
                      <div className="ml-auto w-full mt-8">
                        <button
                          type="button"
                          className="bg-main-color-900 gap-2 w-full inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400"
                          disabled={!codingCodeValidateResp?.isCodingCodeValid}
                          onClick={onStartClick}>
                          {loading ? (
                            <>
                              <Spinner />
                              Loading
                            </>
                          ) : (
                            "Start Interview"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
            {currentTab === CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW && (
              <div>
                <div className="flex w-full">
                  <div className="w-2/4">
                    <span className="flex xl:before:mx-3.5">
                      <p
                        className={`${fontSizes["heading-6"]} text-nowrap mr-10 ml-1 mb-4 p-2`}>
                        Select the Job Role:
                      </p>
                      <JobTemplateDropdown
                        jobDetails={jobDetails || []}
                        selectedJobId={selectedJobId}
                        setSelectedJobId={setSelectedJobId}
                      />
                    </span>
                  </div>
                </div>
                <div>
                  {jobDetails && selectedJobId && (
                    <div>
                      <JobOverview
                        jobDetail={
                          jobDetails.find(
                            (job) => job.jobId === selectedJobId
                          ) || null
                        }
                      />
                    </div>
                  )}
                </div>
                <div className="h-[52vh] pb-6 bg-white-50 -mt-4 py-8 px-10 rounded-lg">
                  <FileUploadCard
                    onFileUpload={handleFileUpload}
                    placeHolderName={"Resume"}
                  />
                </div>
                <div className="flex justify-center pb-2 bg-white-50 -mt-4 py-8 px-10 rounded-lg">
                  <Button
                    title="Submit Resume"
                    onClick={handleResumeSubmit}
                    disabled={
                      isApplicationSubmitted || !resume || !selectedJobId
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default InterviewStart;
