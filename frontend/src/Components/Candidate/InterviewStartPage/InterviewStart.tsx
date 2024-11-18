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
  updateClerkUserInfo,
} from "@src/store/features/userSlice";
import {
  setInterviewCodeInSlice,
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
import { getCandidateId } from "../common/API";
import ChooseQuestion from "./ChooseQuestion";

const Tabs = {
  [InterviewTypes.SCREENING_INTERVIEW]: "Pre-Screening",
  [InterviewTypes.MOCK_INTERVIEW]: "Coding",
};

const InterviewStart = () => {
  const [currentTab, setCurrentTab] = useState(
    InterviewTypes.SCREENING_INTERVIEW
  );
  const user = useUser();
  const session = useSession();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [interviewCode, setInterviewCode] = useState("");
  const { startInterview } = usePreptor();
  const [codeValidateResp, setCodeValidateResp] = useState({
    message: "",
    isCodeValid: true,
    isRun: false,
  });
  const { registerNewUser } = useFirebase();
  const [firstEffectDone, setFirstEffectDone] = useState(false);
  const language = useSelector((state: IRootState) => state.session.language);
  const showInterviewStart = window.innerWidth < 1280;

  useEffect(() => {
    //console.log("Running first effect");
    dispatch(
      updateClerkUserInfo({
        id: user.user?.id || "",
        email: user.user?.primaryEmailAddress?.emailAddress || "",
        name: user.user?.fullName || "",
        phoneNo: user?.user?.primaryPhoneNumber?.phoneNumber || "",
        profilePic: user?.user?.imageUrl || "",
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
      createSession(user.user?.id!, session.session?.id!);
      registerNewUser(user.user);
      //saveState("useEffect - InterviewStart");
    }
  }, [firstEffectDone]); // This runs when firstEffectDone or data changes

  const [loading, setLoading] = useState(false);
  const isCodeInvalid = codeValidateResp.isRun
    ? !codeValidateResp?.isCodeValid
    : true;
  //@ts-ignore
  const isButtonDisabled =
    (currentTab === InterviewTypes.SCREENING_INTERVIEW
      ? isCodeInvalid || !user.user?.id
      : false) || !(language.id > 0);

  const onStartClick = async () => {
    setLoading(true);
    let interviewType = InterviewTypes.SCREENING_INTERVIEW;
    dispatch(updateInterviewType(InterviewTypes.SCREENING_INTERVIEW));
    if (currentTab === InterviewTypes.SCREENING_INTERVIEW && user.user?.id) {
      applyCode(interviewCode, user.user?.id);
    }
    await startInterview(interviewType);
    currentTab === InterviewTypes.SCREENING_INTERVIEW
      ? navigate(PATHS.QUESTION)
      : navigate(PATHS.HOME);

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
    // setCodeValidateResp({ ...response, isRun: true });
    try {
      const candidateId = await getCandidateId(interviewCode);
      setCodeValidateResp({ message: "", isRun: true, isCodeValid: true });
      dispatch(setCandidateId(candidateId));
      dispatch(setInterviewCodeInSlice(interviewCode));
    } catch (error) {
      setCodeValidateResp({
        isRun: true,
        message: "Code invalid",
        isCodeValid: false,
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
              <iframe
                width="853"
                height="480"
                src="https://www.youtube.com/embed/H6GmYama23E?si=NGgBKbojZZ5X1Dg1&autoplay=1&rel=0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Embedded youtube"
              />
            </div>
            {currentTab === InterviewTypes.SCREENING_INTERVIEW && (
              <>
                {/* <ul className="list-decimal mx-4 my-5 text-black-950 text-base">
                  <li>Please use chrome for a better experience</li>
                  <li>
                    This is a 45 minute coding interview asking a Data Structure
                    and Algorithm question
                  </li>
                  <li>
                    Our AI Preptor Pi will conduct this interview. Feel free to
                    interact with the Preptor and ask questions as needed.
                  </li>
                  <li>
                    Make sure that all other tabs and browser windows are
                    closed. COPYING or CHEATING is severely discouraged.
                  </li>
                  <li>
                    Using any tools like chatGpt or any other AI tools or
                    sources is banned. We calculate an integrity score and rate
                    you according to that.
                  </li>
                </ul> */}
              </>
            )}
            <div className="grid grid-cols-2 gap-3">
              <ChooseLanguage />
              {currentTab === InterviewTypes.MOCK_INTERVIEW && (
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
                              isCodeInvalid && codeValidateResp.isRun,
                            "ring-1 ring-inset ring-green-400 placeholder:text-green-400 focus:ring-1 focus:ring-inset focus:ring-green-500":
                              !isCodeInvalid &&
                              !!interviewCode &&
                              codeValidateResp.isRun,
                          }
                        )}
                        placeholder="Enter your interview code"
                        onChange={(e) => setInterviewCode(e.target.value)}
                        value={interviewCode}
                      />
                      {isCodeInvalid && codeValidateResp.isRun && (
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 pb-7">
                          <ExclamationCircleIcon
                            className="h-5 w-5 text-red-500"
                            aria-hidden="true"
                          />
                        </div>
                      )}
                      {!isCodeInvalid &&
                        !!interviewCode &&
                        codeValidateResp.isRun && (
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 pb-7">
                            <CheckCircleIcon className="h-5 w-5 text-green-400" />
                          </div>
                        )}

                      <div
                        className={clsx(
                          "mt-2 text-sm  flex justify-start",
                          isCodeInvalid ? "text-red-600" : "text-green-600"
                        )}
                        id="email-error"
                      >
                        {codeValidateResp.message}
                      </div>
                    </div>
                    <Button
                      title="Verify Code"
                      className="h-8 w-40 mt-2 justify-center"
                      onClick={onClickVerifyCode}
                    />
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2 items-center mt-5 ">
              <button
                type="button"
                className="bg-main-color-900 gap-2 inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400"
                disabled={false}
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
            <ChooseQuestion/>
          </div>
        </div>
      )}
    </>
  );
};

export default InterviewStart;
