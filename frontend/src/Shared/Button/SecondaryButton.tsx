import clsx from "clsx";
import { logEvents } from "../../firebase/service/TelemetryService";
import { useSession } from "@clerk/clerk-react";

interface SecondaryButtonProps {
  title?: string;
  buttonColor?: string;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

const SecondaryButton = ({
  title,
  buttonColor,
  className,
  onClick,
  disabled,
}: SecondaryButtonProps) => {
  const clerkSession = useSession();
  const handleClick = () => {
    // Define the event you want to log
    const event = {
      name: title || "NA",
      type: "BUTTON_CLICK",
      timestamp: new Date().toISOString(),
      details: `Button with title '${title}' was clicked.`,
    };

    const sessionId = clerkSession.session?.id!; // This should be dynamically determined or passed in

    // Log the event
    if (sessionId && event.name != "NA") logEvents(event, sessionId);

    // Call the original onClick if it exists
    if (onClick) {
      onClick();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={clsx(
        buttonColor ?? "bg-secondary-50",
        "text-center items-center rounded-md px-3 py-1 text-md font-semibold text-primary-900 shadow-sm hover:bg-primary-900 hover:text-white-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400 border border-primary-900",
        className
      )}
      disabled={disabled}
    >
      {title}
    </button>
  );
};

export default SecondaryButton;
