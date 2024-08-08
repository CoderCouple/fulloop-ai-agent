import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { ENV_MODES, PATHS } from "@src/Shared/const";
import Button from "@src/Shared/Button/Button";
import clsx from "clsx";
import { Disclosure, Menu } from "@headlessui/react";
import {
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
} from "@heroicons/react/20/solid";
import { fontSizes } from "@src/Shared/fontSizes";
import PopupModal from "../Client/Common/Modal/PopupModal";
import EmailSubmissionForm from "../Client/Common/EmailSubmissionForm/EmailSubmissionForm";
import SecondaryButton from "@src/Shared/Button/SecondaryButton";

const MODE = import.meta.env.VITE_MODE as string;

const TopBarOptions = [
  { title: "Home", to: "/" },
  { title: "Product", to: "#" },
  { title: "Pricing", to: "#" },
];

interface LandingPageTopBarProps {
  setActiveTab?: (tab: string) => void;
  activeTab?: string;
}

const LandingPageTopBar = ({
  setActiveTab,
  activeTab,
}: LandingPageTopBarProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (to: string, title: string) => {
    if (setActiveTab) {
      setActiveTab(title);
    }
    if (to.includes("#")) {
      const [path, hash] = to.split("#");
      navigate(path + (hash ? `#${hash}` : ""));
    } else {
      navigate(to);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  useEffect(() => {
    const currentPath = location.pathname;
    const activeOption = TopBarOptions.find(
      (option) => option.to === currentPath
    );
    if (activeOption && setActiveTab) {
      setActiveTab(activeOption.title);
    }
  }, [location.pathname]);

  return (
    <>
      <Disclosure as="header" className="bg-white sticky top-0 z-20">
        {({ open, close }) => (
          <>
            <nav
              className="mx-auto px-4 sm:px-6 lg:px-1 bg-white-50 flex justify-center"
              aria-label="Global"
            >
              <div className="flex h-16 justify-between items-center md:w-[80%] max-md:w-full">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <a href="#redirectToFirstPage">
                      <img
                        src={clsx(
                          MODE === ENV_MODES.DEV
                            ? "/assets/fulloop_final_logo.png"
                            : "/assets/prepto_logo.svg"
                        )}
                        alt="Fulloop Logo"
                        width={150}
                        height={50}
                      />
                    </a>
                  </div>
                </div>
                <div className="hidden md:flex md:space-x-14 justify-center flex-grow">
                  {TopBarOptions.map((option) =>
                    option.title === "Product" ? (
                      <Menu
                        as="div"
                        className="relative inline-block text-left"
                        key={option.title}
                      >
                        <Menu.Button
                          className={clsx(
                            "inline-flex items-center -mr-4 px-1 pt-1 font-medium text-black-950",
                            fontSizes["heading-6"],
                            activeTab === "Product" &&
                              "border-b-2 border-primary-900"
                          )}
                        >
                          {option.title}
                          <ChevronDownIcon
                            className="ml-2 h-5 w-5"
                            aria-hidden="true"
                          />
                        </Menu.Button>
                        <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-md shadow-xl border border-primary-200 bg-white-50 focus:outline-none">
                          <div className="py-1">
                            <Menu.Item>
                              {({ active }) => (
                                <a
                                  href="/#co-pilot"
                                  className={clsx(
                                    active
                                      ? "bg-gray-100 text-black-950"
                                      : "text-gray-700",
                                    "block px-4 py-2 border-b border-primary-200",
                                    fontSizes["heading-6"]
                                  )}
                                  onClick={() =>
                                    handleNavigate("/#co-pilot", "Product")
                                  }
                                >
                                  Co-pilot
                                </a>
                              )}
                            </Menu.Item>
                            <Menu.Item>
                              {({ active }) => (
                                <a
                                  href="/#autopilot"
                                  className={clsx(
                                    active
                                      ? "bg-gray-100 text-black-950"
                                      : "text-gray-700",
                                    "block px-4 py-2",
                                    fontSizes["heading-6"]
                                  )}
                                  onClick={() =>
                                    handleNavigate("/#autopilot", "Product")
                                  }
                                >
                                  Auto-pilot
                                </a>
                              )}
                            </Menu.Item>
                          </div>
                        </Menu.Items>
                      </Menu>
                    ) : (
                      <Link
                        to={option.to}
                        className={clsx(
                          "inline-flex items-center px-2 pt-1 font-medium text-black-950",
                          fontSizes["heading-6"],
                          activeTab === option.title &&
                            "border-b-2 border-primary-900"
                        )}
                        onClick={() => handleNavigate(option.to, option.title)}
                        key={option.title}
                      >
                        {option.title}
                      </Link>
                    )
                  )}
                </div>
                <div className="hidden md:flex justify-end gap-4">
                  <div className="">
                    <Button
                      title="Request Demo"
                      className="hidden lg:flex"
                      onClick={openModal}
                    />
                  </div>
                  <PopupModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    title="Request Demo"
                  >
                    <EmailSubmissionForm />
                  </PopupModal>
                  <div className="">
                    {(MODE === ENV_MODES.DEMO || MODE === ENV_MODES.DEV) && (
                      <SecondaryButton
                        title="Login"
                        onClick={() => navigate(PATHS.SIGN_IN_CHOICE)}
                        className={`${fontSizes["heading-7"]} h-9`}
                      />
                    )}
                  </div>
                </div>
                <div className="-ml-48 mr-2 flex items-center md:hidden">
                  <Disclosure.Button className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none">
                    {open ? (
                      <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                    )}
                  </Disclosure.Button>
                </div>
              </div>
            </nav>
            <Disclosure.Panel
              onClick={() => {
                close();
              }}
              className="md:hidden bg-white-50 shadow-md mb-2 rounded-md"
            >
              <div className="space-y-1 pb-3 pt-2">
                {TopBarOptions.map((option) =>
                  option.title === "Product" ? (
                    <Menu
                      as="div"
                      className="relative inline-block text-left w-full"
                      key={option.title}
                    >
                      <Menu.Button
                        className={clsx(
                          "block w-full text-left border-l-4 py-2 pl-3 pr-4 font-medium sm:pl-5 sm:pr-6",
                          fontSizes["heading-6"],
                          activeTab === "Product"
                            ? "border-primary-900 bg-primary-100 text-primary-900"
                            : "border-transparent text-gray-700 hover:border-gray-300 hover:bg-gray-50 hover:text-black-950"
                        )}
                      >
                        {option.title}
                        <ChevronDownIcon
                          className="ml-2 h-5 w-5 inline"
                          aria-hidden="true"
                        />
                      </Menu.Button>
                      <Menu.Items className="mt-2 w-full origin-top rounded-md shadow-lg bg-white-50 focus:outline-none">
                        <div className="py-1">
                          <Menu.Item>
                            {({ active }) => (
                              <a
                                href="/#co-pilot"
                                className={clsx(
                                  active
                                    ? "bg-gray-100 text-black-950"
                                    : "text-gray-700",
                                  "block px-4 py-2",
                                  fontSizes["heading-6"]
                                )}
                                onClick={() =>
                                  handleNavigate("/#co-pilot", "Product")
                                }
                              >
                                Co-pilot
                              </a>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {({ active }) => (
                              <a
                                href="/#autopilot"
                                className={clsx(
                                  active
                                    ? "bg-gray-100 text-black-950"
                                    : "text-gray-700",
                                  "block px-4 py-2",
                                  fontSizes["heading-6"]
                                )}
                                onClick={() =>
                                  handleNavigate("/#autopilot", "Product")
                                }
                              >
                                Auto-pilot
                              </a>
                            )}
                          </Menu.Item>
                        </div>
                      </Menu.Items>
                    </Menu>
                  ) : (
                    <Disclosure.Button
                      as="a"
                      href={option.to}
                      className={clsx(
                        "block border-l-4 py-2 pl-3 pr-4 font-medium sm:pl-5 sm:pr-6",
                        fontSizes["heading-6"],
                        activeTab === option.title
                          ? "border-primary-900 bg-primary-100 text-primary-900"
                          : "border-transparent text-gray-700 hover:border-gray-300 hover:bg-gray-50 hover:text-black-950"
                      )}
                      onClick={() => handleNavigate(option.to, option.title)}
                      key={option.title}
                    >
                      {option.title}
                    </Disclosure.Button>
                  )
                )}
                <Disclosure.Button
                  as="a"
                  href="#"
                  className={`${fontSizes["heading-6"]} block border-l-4 border-transparent py-2 pl-3 pr-4 font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700 sm:pl-5 sm:pr-6`}
                >
                  <div className="w-full py-1">
                    {(MODE === ENV_MODES.DEMO || MODE === ENV_MODES.DEV) && (
                      <Button
                        title="Login"
                        className={`w-full ${fontSizes["heading-7"]}`}
                        onClick={() => navigate(PATHS.SIGN_IN_CHOICE)}
                      />
                    )}
                  </div>
                </Disclosure.Button>
              </div>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>
    </>
  );
};

export default LandingPageTopBar;
