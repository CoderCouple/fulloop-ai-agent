import { PauseCircleIcon, PlayCircleIcon } from "@heroicons/react/16/solid";
import { ClockIcon } from "@heroicons/react/24/outline";
import { InterviewTypes } from "@src/Shared/const";
import { updateTime, updateGlobalTime } from "@src/store/features/sessionSlice";
import { IRootState } from "@src/store/store";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logEvents } from "@src/firebase/service/TelemetryService";

interface TimerProps {
  showModalOnTimerEnd: () => void;
  pauseTimer: boolean;
}

const Timer = ({ showModalOnTimerEnd, pauseTimer }: TimerProps) => {
  const dispatch = useDispatch();
  const interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  const sessionId = useSelector((state: IRootState) => state.session.id);
  const isMockInterview = interviewType === InterviewTypes.CODING;
  const [pause, setPause] = useState(false);
  const [seconds, setSeconds] = useState(isMockInterview ? 0 : 2700);
  const HOURS = Math.floor(seconds / 3600);
  const remMinutes = seconds - HOURS * 3600;
  const MINUTES = Math.floor(remMinutes / 60);
  const SECONDS = seconds - MINUTES * 60 - HOURS * 3600;
  const timerPaused = pause || pauseTimer;

  useEffect(() => {
    let interval: string | number | NodeJS.Timeout | undefined = undefined;
    let globalCounterInterval: string | number | NodeJS.Timeout | undefined = undefined;
    if (!timerPaused) {
      interval = setInterval(() => {
        setSeconds((prevSeconds) => {
          const newSeconds = prevSeconds + (isMockInterview ? 1 : -1);
          dispatch(updateTime(newSeconds));
          if (!isMockInterview && newSeconds === 0) {
            setPause(true);
            showModalOnTimerEnd();
          }
          return newSeconds;
        });
      }, 1000);
    }
    globalCounterInterval = setInterval(() => {
      dispatch(updateGlobalTime())
    }, 1000);
    return () => {
      clearInterval(interval);
      clearInterval(globalCounterInterval);
    };
  }, [timerPaused, dispatch]);

  const TimeText = useCallback((time: number) => {
    const timeString = String(time);
    const formattedTime =
      timeString.length === 1 ? `0${timeString}` : timeString;

    if (time) {
      return <div>{formattedTime}</div>;
    }
    return <div>00</div>;
  }, []);

  return (
    <div className="flex flex-row items-center gap-2">
      <div
        onClick={() => {
          const event = {
            name: "Time Play/Pause",
            type: "BUTTON_CLICK",
            timestamp: new Date().toISOString(),
            details: `Button with title Time Play/Pause was clicked.`,
          };
          setPause((pause) => !pause);
          logEvents(event, sessionId);
        }}
      >
        {isMockInterview &&
          (pause ? (
            <PlayCircleIcon className="-ml-0.5 h-7 w-7 text-main-color-900" />
          ) : (
            <PauseCircleIcon className="-ml-0.5 h-7 w-7 text-main-color-900" />
          ))}
      </div>
      <div className="flex flex-row gap-1 items-center border rounded-md px-1.5 py-1 border-main-color-100">
        <ClockIcon className="-ml-0.5 h-7 w-7 text-main-color-900" />
        <div className="text-main-color-900 flex gap-0.5 font-medium">
          {TimeText(HOURS)}
          {":"}
          {TimeText(MINUTES)}
          {":"}
          {TimeText(SECONDS)}
        </div>
      </div>
    </div>
  );
};

export default Timer;
