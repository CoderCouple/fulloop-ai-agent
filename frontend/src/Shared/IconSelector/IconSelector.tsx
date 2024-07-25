import React from "react";
import {
  CheckCircleIcon,
  ArrowRightCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

type IconSelectorProps = {
  checkCircle?: boolean;
  arrowRightCircle?: boolean;
};

const IconSelector: React.FC<IconSelectorProps> = ({
  checkCircle,
  arrowRightCircle,
}) => {
  if (arrowRightCircle) {
    return (
      <ArrowRightCircleIcon
        aria-hidden="true"
        className="h-6 w-6 shrink-0 text-main-color-700"
      />
    );
  }
  if (checkCircle) {
    return (
      <CheckCircleIcon
        aria-hidden="true"
        className="h-6 w-6 shrink-0 text-green-600"
      />
    );
  }
  return (
    <ExclamationCircleIcon
      aria-hidden="true"
      className="h-6 w-6 shrink-0 text-gray-400 group-hover:text-main-color-700"
    />
  );
};

export default IconSelector;
