import clsx from "clsx";

interface ButtonProps {
  EndIcon?: React.FC<any>;
  StartIcon?: React.FC<any>;
  title?: string;
  buttonColor?: string;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

const Button = ({
  title,
  StartIcon,
  EndIcon,
  buttonColor,
  className,
  onClick,
  disabled,
}: ButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        buttonColor ?? "bg-main-color-900",
        "inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400",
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
