import {
  LinkIcon,
  XCircleIcon,
  CodeBracketSquareIcon,
  CodeBracketIcon,
} from "@heroicons/react/24/outline";
import TopBarDropDown from "./TopBarDropDown";
import Timer from "./Timer";
import { UserButton } from "@clerk/clerk-react";
import { useLocation, useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import { useState } from "react";
import Button from "@src/Shared/Button/Button";
import usePreptor from "../Preptor/Preptor";
import { useDispatch } from "react-redux";
import { setTotalTime } from "@src/app/features/sessionSlice";

//@ts-ignore
const endButtons = [
  {
    name: "Start Interview",
    icon: CodeBracketSquareIcon,
  },
  // {
  //   name: "Exit Interview",
  //   icon: XCircleIcon,
  // },
  {
    name: "Url",
    icon: LinkIcon,
  },
];

const TopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [interviewStart, setInterviewStart] = useState(false);
  const { startInterview, exitInterview, isWaiting } = usePreptor();
  const dispatch = useDispatch();

  const onClickExitInterview = async () => {
    await exitInterview();
    dispatch(setTotalTime())
    navigate("/feedback");

  };

  const onClickStartInterview = async () => {
    await startInterview();
    setInterviewStart(true);
  };

  return (
    <header className="bg-white-50">
      <nav
        className="mx-auto flex items-center justify-between py-3.5 px-8"
        aria-label="Global"
      >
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
              <Timer interviewStart={interviewStart} />
            </div>
          </>
        )}
        <div className="flex justify-end gap-3">
          {PATHS.HOME === location.pathname &&
            (interviewStart ? (
              <Button
                title="Exit Interview"
                StartIcon={XCircleIcon}
                onClick={onClickExitInterview}
                disabled={isWaiting}
              />
            ) : (
              <Button
                title="Start Interview"
                StartIcon={CodeBracketIcon}
                onClick={onClickStartInterview}
                disabled={isWaiting}
              />
            ))}
          <UserButton afterSignOutUrl="/" />
        </div>
      </nav>
    </header>
  );
};

export default TopBar;
