import { ClockIcon } from "@heroicons/react/20/solid";

interface TimerProps {
  seconds: string;
  minutes: string;
}

const Timer = ({ seconds, minutes }: TimerProps) => {
  return (
    <div className="flex flex-row items-center gap-2">
      <div className="flex flex-row gap-1 items-center border rounded-md px-1.5 py-1 border-main-color-100">
        <ClockIcon className="-ml-0.5 h-7 w-7 text-main-color-900" />
        <div className="text-main-color-900 flex gap-0.5 font-medium">
          {minutes}
          {":"}
          {seconds}
        </div>
      </div>
    </div>
  );
};

export default Timer;
