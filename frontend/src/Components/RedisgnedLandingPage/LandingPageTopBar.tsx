import { useNavigate } from "react-router-dom";
import { ENV_MODES, PATHS } from "@src/Shared/const";
import Button from "@src/Shared/Button/Button";
import clsx from "clsx";
import { Disclosure } from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/20/solid";

const MODE = import.meta.env.VITE_MODE as string;

const LandingPageTopBar = () => {
  const navigate = useNavigate();

  return (
    <>
      <Disclosure as="header" className="bg-white">
        {({ open }) => (
          <>
            <nav
              className="mx-auto px-4 sm:px-6 lg:px-8 bg-white-50"
              aria-label="Global"
            >
              <div className="flex h-16 justify-between items-center">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <a href="#">
                      <img
                        src={clsx(
                          MODE === ENV_MODES.DEV
                            ? "/assets/fullloopLogo.png"
                            : "/assets/prepto_logo.svg"
                        )}
                        alt="Prepto Logo"
                        width={150}
                        height={50}
                      />
                    </a>
                  </div>
                </div>
                <div className="hidden md:flex md:space-x-8 justify-center flex-grow">
                  <a
                    href="#"
                    className="inline-flex items-center border-b-2 border-indigo-500 px-1 pt-1 text-sm font-medium text-gray-900"
                  >
                    Home
                  </a>
                  <a
                    href="#"
                    className="inline-flex items-center border-b-2 border-transparent px-1 pt-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  >
                    About
                  </a>
                  <a
                    href="#"
                    className="inline-flex items-center border-b-2 border-transparent px-1 pt-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  >
                    Community
                  </a>
                  <a
                    href="#"
                    className="inline-flex items-center border-b-2 border-transparent px-1 pt-1 text-sm font-medium text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  >
                    Blog
                  </a>
                </div>
                <div className="hidden md:flex justify-end">
                  <div className="">
                    {(MODE === ENV_MODES.DEMO || MODE === ENV_MODES.DEV) && (
                      <Button
                        title="Sign in"
                        onClick={() => navigate(PATHS.SIGN_IN_CHOICE)}
                      />
                    )}
                  </div>
                </div>
                <div className="-ml-48 mr-2 flex items-center md:hidden">
                  <Disclosure.Button className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500">
                    {open ? (
                      <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                    )}
                  </Disclosure.Button>
                </div>
              </div>
            </nav>
            <Disclosure.Panel className="md:hidden bg-white-50 mb-2 rounded-md">
              <div className="space-y-1 pb-3 pt-2">
                <Disclosure.Button
                  as="a"
                  href="#"
                  className="block border-l-4 border-indigo-500 bg-indigo-50 py-2 pl-3 pr-4 text-base font-medium text-indigo-700 sm:pl-5 sm:pr-6"
                >
                  Home
                </Disclosure.Button>
                <Disclosure.Button
                  as="a"
                  href="#"
                  className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700 sm:pl-5 sm:pr-6"
                >
                  About
                </Disclosure.Button>
                <Disclosure.Button
                  as="a"
                  href="#"
                  className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700 sm:pl-5 sm:pr-6"
                >
                  Community
                </Disclosure.Button>
                <Disclosure.Button
                  as="a"
                  href="#"
                  className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700 sm:pl-5 sm:pr-6"
                >
                  Blog
                </Disclosure.Button>
                <Disclosure.Button
                  as="a"
                  href="#"
                  className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-gray-500 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-700 sm:pl-5 sm:pr-6"
                >
                  <div className="w-full py-1">
                    {(MODE === ENV_MODES.DEMO || MODE === ENV_MODES.DEV) && (
                      <Button
                        title="Sign in"
                        className="w-full"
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
