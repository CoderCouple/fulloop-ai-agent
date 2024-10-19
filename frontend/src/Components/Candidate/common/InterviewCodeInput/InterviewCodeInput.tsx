import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/20/solid";
import Button from "@src/Shared/Button/Button";
import {
  startInterviewApi,
  verifyInterviewCode,
} from "@src/Components/Candidate/common/API";
import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import { useDispatch, useSelector } from "react-redux";

import { applyCode } from "@src/firebase/service/PromoService";
import { useUser } from "@clerk/clerk-react";
import { IRootState } from "@src/store/store";
import usePreptor from "@src/Components/Candidate/common/Preptor/Preptor2";
import Spinner from "@src/Shared/Spinner/Spinner";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";

interface InterviewCodeInputProps {
  activeTab: string;
  interviewCode: string;
}

const InterviewCodeInput: React.FC<InterviewCodeInputProps> = ({
  activeTab,
  interviewCode,
}) => {
  const { user } = useUser();
  const dispatch = useDispatch();
  const { navigateToCodingInterview, navigateToPreScreeningInterview } =
    useNavigation();
  const { startInterview } = usePreptor();
  const [message, setMessage] = useState("");
  const [interviewCODE, setInterviewCode] = useState(interviewCode);
  const [loading, setLoading] = useState(false);
  const [startInterviewLoading, setStartInterviewLoading] = useState(false);
  const [isCodeVerified, setIsCodeVerified] = useState(false);
  const [isCodeValid, setIsCodeValid] = useState<boolean>(false);
  const candidateId = useSelector(
    (state: IRootState) => state.user.candidateId
  );
  const jobId = useSelector((state: IRootState) => state.user.jobId);
  useEffect(() => {
    if (interviewCode) {
      onClickVerifyCode(interviewCode);
    }
  }, [interviewCode]);

  const onClickVerifyCode = async (interviewCode: string) => {
    setLoading(true);
    setIsCodeVerified(true);
    const result = await verifyInterviewCode(interviewCode, dispatch);
    setIsCodeValid(result.isValid);
    setMessage(result.message);
    setLoading(false);
  };

  const onStartClick = async () => {
    setStartInterviewLoading(true);
    if (activeTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW && user) {
      applyCode(interviewCode, user?.id);
    }
    try {
      if (
        activeTab === CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW &&
        candidateId
      ) {
        await startInterviewApi(candidateId, interviewCode);
        navigateToPreScreeningInterview(jobId, candidateId, interviewCode);
      } else if (
        activeTab === CANDIDATE_HOME_SCREEN_TABS.CODING &&
        candidateId
      ) {
        await startInterview();
        if (candidateId) {
          await startInterviewApi(candidateId, interviewCode);
          navigateToCodingInterview(jobId, candidateId, interviewCode);
        }
      }
    } catch (error) {
      console.error("Error while starting the interview.");
    }
    setStartInterviewLoading(false);
  };

  if (loading) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
        <Spinner height={28} width={28} />
      </div>
    );
  }

  return (
    <div className="mt-9 flex gap-4">
      <div className="relative mt-2 rounded-md flex w-full flex-col">
        <input
          name="email"
          className={clsx(
            "block w-full rounded-md outline-black-100 ring-black-100 ring-1 outline-2 border-0 px-1.5 py-1.5 pr-10",
            !isCodeVerified
              ? ""
              : isCodeValid && interviewCODE.length > 0
              ? "ring-1 ring-inset ring-green-400 placeholder:text-green-400 focus:ring-1 focus:ring-inset focus:ring-green-500"
              : "text-red-900 ring-red-300 ring-1 placeholder:text-red-300 focus:ring-1 focus:ring-inset focus:ring-red-500"
          )}
          placeholder="Enter your interview code"
          onChange={(e) => {
            setIsCodeVerified(false);
            setInterviewCode(e.target.value);
          }}
          value={interviewCODE}
        />
        {isCodeVerified && !isCodeValid && interviewCODE.length > 0 && (
          <div className="pointer-events-none absolute -top-10 inset-y-0 right-0 flex items-center pr-3 pb-7">
            <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
          </div>
        )}
        {isCodeVerified && isCodeValid && interviewCODE.length > 0 && (
          <div className="pointer-events-none absolute -top-10 inset-y-0 right-0 flex items-center pr-3 pb-7">
            <CheckCircleIcon className="h-5 w-5 text-green-400" />
          </div>
        )}
        {isCodeVerified && interviewCODE.length > 0 && (
          <div
            className={clsx(
              "mt-2 text-sm flex justify-start",
              !isCodeValid ? "text-red-600" : "text-green-600"
            )}
            id="email-error">
            {message}
          </div>
        )}
      </div>
      <div>
        <Button
          title="Verify Code"
          className="h-9 w-40 mt-2 justify-center"
          onClick={() => onClickVerifyCode(interviewCODE)}
        />
        <div className="ml-auto w-full mt-8">
          <button
            type="button"
            className="bg-main-color-900 gap-2 w-full inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400"
            disabled={!isCodeValid}
            onClick={onStartClick}>
            {startInterviewLoading ? (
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
  );
};

export default InterviewCodeInput;
