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
import { InterviewTypes, PATHS } from "@src/Shared/const";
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
import { getCandidateInterviewDetails, startInterviewApi } from "../common/API";
import { INTERVIEW_STATUS } from "../Prescreen/Const";
import QuestionSelection from "./QuestionSelection";
import { isGodMode } from "@src/Components/Client/Dashboard/WhiteList/WhiteList";

const Tabs = {
  [InterviewTypes.SCREENING_INTERVIEW]: "Pre-Screening",
  [InterviewTypes.CODING]: "Coding",
};

const InterviewStart = () => {
  const [currentTab, setCurrentTab] = useState(
    InterviewTypes.SCREENING_INTERVIEW
  );
  const { user } = useUser();
  const session = useSession();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [interviewCode, setInterviewCode] = useState("");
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
  let currentCandidateId = useSelector(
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
    (currentTab === InterviewTypes.SCREENING_INTERVIEW
      ? isCodingCodeInvalid || !user?.id
      : false) || !(language.id > 0);

  const email = user?.primaryEmailAddress?.emailAddress || "";

  const onStartClick = async () => {
    setLoading(true);
    // let interviewType = InterviewTypes.SCREENING_INTERVIEW;
    // dispatch(updateInterviewType(InterviewTypes.SCREENING_INTERVIEW));
    if (currentTab === InterviewTypes.SCREENING_INTERVIEW && user?.id) {
      applyCode(interviewCode, user?.id);
    }
    try {
      if (currentTab === InterviewTypes.SCREENING_INTERVIEW) {
        await startInterviewApi(currentCandidateId, currentInterviewCode);
        navigate(PATHS.QUESTION);
      } else {
        await startInterview();
        await startInterviewApi(currentCandidateId, currentInterviewCode);
        navigate(PATHS.HOME);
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

  const onClickVerifyCode = async () => {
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
        currentTab === InterviewTypes.SCREENING_INTERVIEW &&
        interviewType === InterviewTypes.SCREENING_INTERVIEW &&
        currentInterviewStatus !== INTERVIEW_STATUS.INTERVIEW_ENDED
      ) {
        setIsPreScreenCodeValid({
          message: "",
          isRun: true,
          isPreScreenCodeValid: true,
        });
      } else if (
        currentTab === InterviewTypes.CODING &&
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

  return (
    <>
      {showInterviewStart ? (
        <div className="h-[70vh] flex justify-center items-center text-xl font-semibold">
          Please login from your computer
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg bg-white shadow m-20 bg-white-50">
          <div className="px-8 py-5">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex">
                {Object.entries(Tabs).map(([tab_enum, tab_name]) => (
                  <div
                    key={tab_name}
                    className={clsx(
                      currentTab === tab_enum
                        ? "text-main-color-900 border-main-color-800"
                        : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700",
                      "w-1/2 border-b-2 py-4 px-1 text-center text-sm font-medium cursor-pointer"
                    )}
                    onClick={() => setCurrentTab(tab_enum as InterviewTypes)}
                  >
                    {tab_name}
                  </div>
                ))}
              </nav>
            </div>
            <div className="mt-4 flex justify-center">
              {currentTab === InterviewTypes.CODING ? (<iframe
                width="853"
                height="480"
                src="https://www.youtube.com/embed/eUmPAPtzdOw?autoplay=1"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Embedded youtube"
              />) : (<iframe
                width="853"
                height="480"
                src="https://www.youtube.com/embed/zCouUNnFL-k?autoplay=1"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Embedded youtube"
              />)}
            </div>
            <div className="flex justify-end">
              <div className="w-3/6">
                {currentTab === InterviewTypes.SCREENING_INTERVIEW && (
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
                                !!interviewCode &&
                                preScreenCodeValidateResp.isRun,
                            }
                          )}
                          placeholder="Enter your interview code"
                          onChange={(e) => setInterviewCode(e.target.value)}
                          value={interviewCode}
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
                          !!interviewCode &&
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
                          id="email-error"
                        >
                          {preScreenCodeValidateResp.message}
                        </div>
                      </div>
                      <div>
                        <div>
                          <Button
                            title="Verify Code"
                            className="h-9 w-40 mt-2 justify-center"
                            onClick={onClickVerifyCode}
                          />
                        </div>
                        <div className="ml-auto w-full mt-8">
                          <button
                            type="button"
                            className="bg-main-color-900 gap-2 w-full inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400"
                            disabled={
                              !preScreenCodeValidateResp?.isPreScreenCodeValid
                            }
                            onClick={onStartClick}
                          >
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
              {currentTab === InterviewTypes.CODING && (
                <>
                  <ChooseLanguage />
                  {isGodMode(email) && (<QuestionSelection questionBank={questionBank}/>)}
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
                        id="email-error"
                      >
                        {codingCodeValidateResp.message}
                      </div>
                    </div>
                    <div>
                      <div>
                        <Button
                          title="Verify Code"
                          className="h-9 w-40 mt-2 justify-center"
                          onClick={onClickVerifyCode}
                        />
                      </div>
                      <div className="ml-auto w-full mt-8">
                        <button
                          type="button"
                          className="bg-main-color-900 gap-2 w-full inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400"
                          disabled={!codingCodeValidateResp?.isCodingCodeValid}
                          onClick={onStartClick}
                        >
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
        </div>
      )}
    </>
  );
};

export default InterviewStart;
