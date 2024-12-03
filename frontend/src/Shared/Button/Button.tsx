import clsx from "clsx";
import { logEvents } from "../../firebase/service/TelemetryService";
import { useSession } from "@clerk/clerk-react";

interface ButtonProps {
  EndIcon?: React.FC<any>;
  StartIcon?: React.FC<any>;
  title?: string;
  buttonColor?: string;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  titleColor?: string;
}

const Button = ({
  title,
  StartIcon,
  EndIcon,
  buttonColor,
  className,
  onClick,
  disabled,
  titleColor,
}: ButtonProps) => {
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
        buttonColor ?? "bg-main-color-900",
        titleColor ?? "text-white-50",
        "inline-flex  items-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400",
        className
      )}
      disabled={disabled}
    >
      {StartIcon && (
        <div className="pr-2">
          <StartIcon className="-ml-0.5 h-5 w-5" aria-hidden="true" />
        </div>
      )}
      {title && <div>{title}</div>}
      {EndIcon && <EndIcon className="-ml-0.5 h-5 w-5" aria-hidden="true" />}
    </button>
  );
};

export default Button;
