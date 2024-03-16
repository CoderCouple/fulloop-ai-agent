import { Fragment, useState } from "react";
import { Popover, Transition } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { setLanguage, Language } from "@src/app/features/sessionSlice";
import { IRootState } from "@src/app/store";
import { useDispatch, useSelector } from "react-redux";

const languages = [
  { name: "Python", id:92, version: "Python (3.11.2)",href: "#" },
  { name: "C++", id:54, version: "GCC (9.2.0)", href: "#" },
  { name: "Java", id:91, version: "JDK (17.0.6)", href: "#" },
  { name: "Javascript", id:93, version: "Node (18.15.0)", href: "#" },
];

const TopBarDropDown: React.FC = () => {

  const language =  useSelector(
    (state: IRootState) => state.session.language // Default to Javascript
  );
  const dispatch = useDispatch();

  const dispatchLanguage = (value: Language) => {
    console.log(value);
    dispatch(setLanguage(value)) 
  }

  // Type the event handler function
  const handleItemClick = (item: Language) => {
    dispatchLanguage(item); // Update the selected item state
  };

  return (
    <Popover className="relative">
      <Popover.Button className="inline-flex items-center gap-x-1 text-sm font-semibold leading-6 text-gray-900">
        <span className="font-semibold text-xl">{language.name}</span>
        <ChevronDownIcon className="h-5 w-5" aria-hidden="true" />
      </Popover.Button>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-200"
        enterFrom="opacity-0 translate-y-1"
        enterTo="opacity-100 translate-y-0"
        leave="transition ease-in duration-150"
        leaveFrom="opacity-100 translate-y-0"
        leaveTo="opacity-0 translate-y-1"
      >
        <Popover.Panel className="absolute left-1/2 z-10 mt-5 flex w-screen max-w-min -translate-x-1/2 px-4">
          <div className="w-56 shrink rounded-xl bg-white p-4 text-sm font-semibold leading-6 text-gray-900 shadow-lg ring-1 ring-gray-900/5">
            {languages.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="block p-2 hover:text-indigo-600"
                onClick={(e) => {
                  e.preventDefault(); // Prevent default anchor behavior
                  handleItemClick(item);
                }} // Add onClick handler
              >
                {item.name}
              </a>
            ))}
          </div>
        </Popover.Panel>
      </Transition>
    </Popover>
  );
};

export default TopBarDropDown;
