import { ArrowUpCircleIcon } from "@heroicons/react/24/outline";
import Timer from "./Timer";
import { UserButton, useAuth } from "@clerk/clerk-react";
import { useLocation } from "react-router-dom";
import { ENV_MODES, PATHS } from "@src/Shared/const";
import Button from "@src/Shared/Button/Button";
import usePreptor from "../Preptor/PreptorCopy";
import { useDispatch, useSelector } from "react-redux";
import {
  setTotalTime,
  updateEndInterviewTime,
} from "@src/store/features/sessionSlice";
import EndInternInterview from "./EndInternInterview";
import { useState } from "react";
import useFirebase from "@src/firebase/hooks/UseFirebase";
import clsx from "clsx";
import { IRootState } from "@src/store/store";
import { endInterviewApi } from "../API";
import { getQueryParameter } from "@src/Shared/Utils";

const MODE = import.meta.env.VITE_MODE || "";

const TopBar = () => {
  const location = useLocation();
  const { exitInterview, interviewCompleted } = usePreptor();
  const interviewCode =
    useSelector((state: IRootState) => state.session.currentInterviewCode) ||
    getQueryParameter("interviewCode");
  const candidateId = useSelector(
    (state: IRootState) => state.user.candidateId
  );
  const dispatch = useDispatch();
  const { signOut } = useAuth();
  const [showExitModal, setShowExitModal] = useState(false);
  const [stopTimer, setStopTimer] = useState(false);

  const { endSession } = useFirebase();
  const onClickExitInterview = async () => {
    setStopTimer(true);
    exitInterview();
    dispatch(setTotalTime());
    dispatch(updateEndInterviewTime());
    endSession();
    try {
      if (interviewCode) {
        await endInterviewApi(candidateId, interviewCode);
        setShowExitModal(true);
      }
    } catch (error) {
      console.error("Error while ending the interview");
    }
    //saveState("onClickExitInterview - TopBar");
  };

  const showModalOnTimerEnd = () => {
    setShowExitModal(true);
  };

  return (
    <>
      <header className="bg-white-50">
        <nav
          className="mx-auto flex items-center justify-between py-3.5 px-8"
          aria-label="Global">
          <EndInternInterview
            open={showExitModal}
            isWaiting={!interviewCompleted}
            closeModal={() => setShowExitModal(false)}
          />
          <div className="flex">
            <div
              onClick={() => {
                signOut();
                window.location.assign("/");
              }}
              className="cursor-pointer">
              <span className="sr-only">Your Company</span>
              <img
                src={clsx(
                  MODE === ENV_MODES.DEV
                    ? "/assets/fulloop_final_logo.png"
                    : "/assets/prepto_logo.svg"
                )}
                alt="Prepto Logo"
                width={150}
                height={50}
              />
            </div>
          </div>
          {PATHS.HOME === location.pathname && (
            <>
              <div className="flex ">
                <Timer
                  showModalOnTimerEnd={showModalOnTimerEnd}
                  pauseTimer={stopTimer}
                />
              </div>
            </>
          )}
          <div className="flex justify-end gap-3">
            {PATHS.HOME === location.pathname && (
              <Button
                title="Submit Interview"
                StartIcon={ArrowUpCircleIcon}
                onClick={onClickExitInterview}
                disabled={interviewCompleted}
              />
            )}
            <UserButton afterSignOutUrl="/" />
          </div>
        </nav>
      </header>
    </>
  );
};

export default TopBar;
