import { PauseCircleIcon, PlayCircleIcon } from "@heroicons/react/16/solid";
import { ClockIcon } from "@heroicons/react/24/outline";
import { updateTime } from "@src/app/features/sessionSlice";
import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";

interface TimerProps {
  callback?: (arg0: number) => void;
}

const Timer = ({ callback }: TimerProps) => {
  const dispatch = useDispatch();
  const [pause, setPause] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const HOURS = Math.floor(seconds / 3600);
  const remMinutes = seconds - HOURS * 3600;
  const MINUTES = Math.floor(remMinutes / 60);
  const SECONDS = seconds - MINUTES * 60 - HOURS * 3600;

  useEffect(() => {
    const interval = setInterval(() => {
      if (!pause) {
        setSeconds((seconds) => seconds + 1);
        callback && callback(seconds + 1);
<<<<<<< HEAD
<<<<<<< HEAD
        //console.log(`Update time in timer: ${seconds}`)
=======
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
=======
        //console.log(`Update time in timer: ${seconds}`)
>>>>>>> aabd2dd (additional_changes)
        dispatch(updateTime(seconds));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [pause]);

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
      <div onClick={() => setPause((pause) => !pause)}>
        {pause ? (
          <PlayCircleIcon className="-ml-0.5 h-7 w-7 text-main-color-900" />
        ) : (
          <PauseCircleIcon className="-ml-0.5 h-7 w-7 text-main-color-900" />
        )}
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
