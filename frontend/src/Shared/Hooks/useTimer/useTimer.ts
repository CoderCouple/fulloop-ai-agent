import { useCallback, useEffect, useState } from "react";

interface UseTimerProps {
  expiryTimeStamp: number;
  onExpire: () => void;
}

export const useTimer = ({ expiryTimeStamp, onExpire }: UseTimerProps) => {
  const [seconds, setSeconds] = useState(expiryTimeStamp);

  const onRestart = useCallback(() => {
    setSeconds(expiryTimeStamp);
  }, []);
  useEffect(() => {
    let interval: string | number | NodeJS.Timeout | undefined = undefined;

    interval = setInterval(() => {
      setSeconds((prevSeconds) => {
        if (prevSeconds === 0) {
          return 0;
        }
        const newSeconds = prevSeconds + -1;
        if (newSeconds === 0) {
          onExpire();
        }
        return newSeconds;
      });
    }, 1000);
    if (seconds === 0) {
      return () => clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, []);

  const TimeText = useCallback((time: number) => {
    const timeString = String(time);
    const formattedTime =
      timeString.length === 1 ? `0${timeString}` : timeString;

    if (time) {
      return formattedTime;
    }
    return "00";
  }, []);
  return {
    seconds: TimeText(seconds),
    minutes: TimeText(Math.floor(seconds / 60)),
    onRestart,
  };
};
