import { XCircleIcon } from "@heroicons/react/24/outline";
import TopBarDropDown from "./TopBarDropDown";
import Timer from "./Timer";
import { UserButton } from "@clerk/clerk-react";
import { useLocation, useNavigate } from "react-router-dom";
import { InterviewTypes, PATHS } from "@src/Shared/const";
import Button from "@src/Shared/Button/Button";
import usePreptor from "../Preptor/Preptor2";
import { useDispatch } from "react-redux";
import { setTotalTime } from "@src/app/features/sessionSlice";
import EndInternInterview from "./EndInternInterview";
import { useState } from "react";
import { useSelector } from "react-redux";
import { IRootState } from "@src/app/store";
import useFirebase from "@src/firebase/hooks/UseFirebase";

const TopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { exitInterview, isWaiting } = usePreptor();
  const dispatch = useDispatch();
  const [showExitModal, setShowExitModal] = useState(false);
  const [stopTimer, setStopTimer] = useState(false);
  const interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  const isInternInterviewMode =
    interviewType === InterviewTypes.PREPTO_INTERN_INTERVIEW;

  const { saveState, endSession} = useFirebase();    
  const onClickExitInterview = async () => {
    setStopTimer(true);
    await exitInterview();
    dispatch(setTotalTime());
    endSession()
    saveState()
    if (isInternInterviewMode) {
      setShowExitModal(true);
    } else {
      navigate("/feedback");
    }
  };

  const showModalOnTimerEnd = () => {
    setShowExitModal(true);
  };

  return (
    <>
      <header className="bg-white-50">
        <nav
          className="mx-auto flex items-center justify-between py-3.5 px-8"
          aria-label="Global"
        >
          {isInternInterviewMode && <EndInternInterview open={showExitModal} />}
          <div className="flex">
            <a href="/">
              <span className="sr-only">Your Company</span>
              <img
                src="/assets/prepto_logo.svg"
                alt="Prepto Logo"
                width={250}
                height={50}
              />
            </a>
          </div>
          {PATHS.HOME === location.pathname && (
            <>
              <div className="flex gap-x-12">
                <TopBarDropDown />
              </div>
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
                title="Exit Interview"
                StartIcon={XCircleIcon}
                onClick={onClickExitInterview}
                disabled={isWaiting}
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
