import React from "react";
import AvatarFrame from "@src/Shared/AvatarFrame/AvatarFrame";

interface LooperCardProps {
  imageUrl?: string;
  iconUrl?: string;
  looperName?: string;
  looperRole?: string;
  topLabel?: string;
  bottomLeftLabel?: string;
  bottomRightLabel?: string;
  isActive: boolean;
}

const LooperCard: React.FC<LooperCardProps> = ({
  imageUrl,
  iconUrl,
  looperName,
  looperRole,
  topLabel,
  bottomLeftLabel,
  bottomRightLabel,
  isActive,
}) => {
  return (
    <div className="relative bg-white-50 py-6 shadow-[rgba(0,0,0,0)_-26px_28px_28px_0px] shadow-primary-200 rounded-3xl mt-14 max-w-sm mx-auto mb-10">
      {isActive && topLabel && (
        <div className="absolute opacity-85 top-0 left-14 transform -translate-x-1/2 -translate-y-1/2 text-xs sm:text-xs sm:left-14 md:text-sm lg:text-md xl:text-lg">
          <div className="relative rounded-full shadow-md bg-white-50 px-4 py-2 border border-primary-900">
            <p className="relative text-gray-700 whitespace-nowrap z-10">
              {topLabel}
            </p>
          </div>
        </div>
      )}
      <AvatarFrame
        imageUrl={imageUrl}
        iconUrl={iconUrl}
        looperName={looperName}
        looperRole={looperRole}
      />
      {isActive && bottomLeftLabel && (
        <div className="absolute opacity-85 -bottom-3 left-14 transform -translate-x-1/2 -translate-y-1/2 text-xs sm:text-xs sm:-bottom-3 md:text-sm lg:text-md xl:text-lg">
          <div className="relative rounded-full shadow-md bg-white-50 px-4 py-2 border border-primary-900">
            <p className="relative text-gray-700 whitespace-nowrap z-10">
              {bottomLeftLabel}
            </p>
          </div>
        </div>
      )}
      {isActive && bottomRightLabel && (
        <div className="absolute -right-40 bottom-28 transform opacity-85 -translate-x-1/2 -translate-y-1/2 text-xs sm:text-xs sm:bottom-40 md:text-sm lg:text-md xl:text-lg">
          <div className="relative rounded-full shadow-md bg-white-50 px-4 py-2 border border-primary-900">
            <p className="relative text-gray-700 whitespace-nowrap z-10">
              {bottomRightLabel}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LooperCard;
