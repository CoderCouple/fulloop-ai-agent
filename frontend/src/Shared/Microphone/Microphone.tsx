import React from "react";
import { MicrophoneIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";
import { logEvents } from "@src/firebase/service/TelemetryService";

interface MicrophoneProps {
  isDisabled?: boolean;
  isActive?: boolean;
  onClick?: () => void;
  sessionId?: string;
  logEventDetails?: string;
}

const Microphone: React.FC<MicrophoneProps> = ({
  isDisabled,
  isActive,
  onClick,
  sessionId,
  logEventDetails,
}) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    }
    const event = {
      name: "MicrophoneIcon",
      type: "BUTTON_CLICK",
      timestamp: new Date().toISOString(),
      details: logEventDetails ? logEventDetails : "",
    };
    if (sessionId) {
      logEvents(event, sessionId);
    }
  };

  return (
    <button
      disabled={isDisabled}
      style={{ color: "GrayText" }}
      className="text-black-500 cursor-pointer"
      onClick={handleClick}
    >
      <MicrophoneIcon
        className={clsx(
          "-ml-0.5 h-10 w-10 rounded-full p-1 me-2",
          isActive && !isDisabled
            ? "text-white-50 bg-main-color-900"
            : "border-main-color-900 text-main-color-900 border-2"
        )}
      />
    </button>
  );
};

export default Microphone;
