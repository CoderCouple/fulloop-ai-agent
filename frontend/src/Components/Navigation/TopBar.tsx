import { LinkIcon, XCircleIcon } from "@heroicons/react/24/outline";
import TopBarDropDown from "./TopBarDropDown";
import Timer from "./Timer";
import { UserButton } from "@clerk/clerk-react";
import { useLocation, useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";

const endButtons = [
  {
    name: "Exit Interview",
    icon: XCircleIcon,
  },
  {
    name: "Url",
    icon: LinkIcon,
  },
];

const TopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <header className="bg-white-50">
      <nav
        className="mx-auto flex items-center justify-between py-3.5 px-8"
        aria-label="Global"
      >
        <div className="flex">
          <a href="/">
            <span className="sr-only">Your Company</span>
            <img
              src="/assets/logo.svg"
              alt="Prepto Logo"
              width={150}
              height={24}
            />
          </a>
        </div>
        {PATHS.HOME === location.pathname && (
          <div className="flex gap-x-12">
            <TopBarDropDown />
          </div>
        )}
        {PATHS.HOME === location.pathname && (
          <div className="flex ">
            <Timer />
          </div>
        )}
        {/* change start to exit and exit to start button */}
        <div className="flex justify-end gap-3">
          {endButtons.map((endButton) => (
            <>
              <button
                type="button"
                className="bg-main-color-900 inline-flex items-center gap-3 rounded-md px-3  py-2 text-sm font-semibold text-white shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                key={endButton.name}
                onClick={() => navigate("/feedback")}
              >
                <endButton.icon className="-ml-0.5 h-5 w-5 text-white-50" />
                <div className="text-white-50">{endButton.name}</div>
              </button>
            </>
          ))}
          <UserButton afterSignOutUrl="/" />
        </div>
      </nav>
    </header>
  );
};

export default TopBar;
