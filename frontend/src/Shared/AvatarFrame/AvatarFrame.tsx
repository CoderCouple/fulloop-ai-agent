import React from "react";

interface AvatarFrameProps {
  imageUrl?: string;
  iconUrl?: string;
  looperName?: string;
  looperRole?: string;
}

const AvatarFrame: React.FC<AvatarFrameProps> = ({
  imageUrl,
  iconUrl,
  looperName,
  looperRole,
}) => {
  return (
    <div className="relative bg-white-50 py-10 rounded-lg max-w-sm mx-auto">
      <div className="absolute h-[15%] w-[15%] top-0 right-4 text-main-color-700">
        <img src={iconUrl} />
      </div>
      <div className="flex justify-center -mt-4">
        <div className="w-[50%] h-[50%] rounded-full overflow-hidden border-white">
          <img
            src={imageUrl}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      <div className="mt-2 font-semibold text-center">
        <p className="text-black-950 text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl">
          {looperName}
        </p>
      </div>
      <div className="mt-2 font-medium text-center">
        <p className="text-gray-700 text-sm sm:text-md md:text-lg lg:text-xl xl:text-2xl">
          {looperRole}
        </p>
      </div>
    </div>
  );
};

export default AvatarFrame;
