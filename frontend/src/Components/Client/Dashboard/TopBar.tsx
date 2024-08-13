import { UserButton } from "@clerk/clerk-react";
import { ENV_MODES } from "@src/Shared/const";
import clsx from "clsx";
// import { BoltIcon } from "@heroicons/react/20/solid";
// import { BellIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
// import Button from "@src/Shared/Button/Button";
// import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const MODE = import.meta.env.VITE_MODE || "";

export default function TopBar() {
  // const [placeholder, setPlaceholder] = useState("Search Job Title");

  // useEffect(() => {
  //   const updatePlaceholder = () => {
  //     if (window.innerWidth < 640) {
  //       setPlaceholder("Search");
  //     } else {
  //       setPlaceholder("Search Job Title");
  //     }
  //   };

  //   updatePlaceholder();
  //   window.addEventListener("resize", updatePlaceholder);
  //   return () => window.removeEventListener("resize", updatePlaceholder);
  // }, []);
  const navigate = useNavigate();

  return (
    <div className="bg-white-50 px-4 py-2 sm:px-8 sm:py-4 md:px-12 md:py-4 sticky top-0">
      <div className="flex justify-between items-center gap-2 sm:gap-4 ">
        <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 ml-8">
          {/* <img
            className="w-4 h-4 sm:w-5 sm:h-5 md:w-8 md:h-8 cursor-pointer"
            src="/assets/dashboard_topbar_arrow.svg"
            alt="Double Arrow"
          /> */}
          <img
            src={clsx(
              MODE === ENV_MODES.DEV
                ? "/assets/fulloop_final_logo.png"
                : "/assets/prepto_logo.svg"
            )}
            className="w-28 sm:w-36 md:w-36 cursor-pointer"
            onClick={() => navigate("/")}
          />
        </div>
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
          {/* <div className="flex items-center border border-gray-300 rounded-full px-2 py-1 sm:px-3 sm:py-2">
            <MagnifyingGlassIcon className="text-primary-500 w-3 sm:w-5 md:w-6" />
            <input
              type="text"
              placeholder={placeholder}
              className="ml-2 bg-transparent focus:outline-none text-gray-400 text-xs sm:text-sm md:text-base placeholder-gray-400 sm:max-w-36 md:max-w-40 max-w-12"
            />
          </div> */}
          {/* <BellIcon className="w-4 sm:w-5 md:w-6 mx-1 sm:mx-2 cursor-pointer text-primary-500" /> */}
          {/* <button className="flex items-center bg-primary-700 rounded-md px-2 py-1 sm:px-4 sm:py-2 gap-1 sm:gap-2">
            <img
              src="/assets/dashboard_topbar_flash.svg"
              alt="Flash Icon"
              className="w-4 sm:w-5 md:w-6"
            />
            <p className="text-white-50 text-xs sm:text-sm md:text-base">
              Upgrade
            </p>
          </button> */}
          {/* <Button
            title="Upgrade"
            StartIcon={BoltIcon}
            className="bg-primary-700 hover:bg-primary-500"
          /> */}
          {/* <div className="flex rounded-full justify-center items-center">
            {user.user?.imageUrl ? (
              <img
                className="rounded-full w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11"
                src={user.user?.imageUrl}
                alt="User Image"
              />
            ) : (
              <img
                className="rounded-full w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11"
                src="/assets/prepto_icon.svg"
                alt="User Image"
              />
            )}
          </div> */}
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </div>
  );
}
