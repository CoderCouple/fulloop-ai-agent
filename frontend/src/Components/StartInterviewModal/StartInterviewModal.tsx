import { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import Button from "@src/Shared/Button/Button";
import ChooseLanguage from "./ChooseLanguage";

interface StartInterviewDialogueProps {
  onInterviewStart: () => Promise<void>;
  isWaiting1: boolean;
}

const StartInterviewDialogue = ({
  onInterviewStart,
  isWaiting1,
}: StartInterviewDialogueProps) => {
  const [open, setOpen] = useState(true);

  const onStartInterviewClick = async () => {
    await onInterviewStart();
    setOpen(false);
  };

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={() => {}}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full justify-center text-center items-center p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-0 scale-95"
              enterTo="opacity-100 translate-y-0 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 scale-100"
              leaveTo="opacity-0 translate-y-0 scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all my-8 w-full sm:max-w-sm sm:p-6 bg-white-50">
                <div>
                  <div className="text-center">
                    <Dialog.Title
                      as="h3"
                      className="text-base font-semibold leading-6 text-gray-900"
                    >
                      Start Interview
                    </Dialog.Title>
                    <div>
                      <ChooseLanguage />
                    </div>
                    <div className="mt-2">
                      <p className="flex text-sm text-gray-500">
                        Start your session by clicking start interview
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <Button
                    title="Start"
                    className="w-full text-center flex justify-center focus-visible:outline-0 focus-visible:outline-offset-0 focus-visible:outline-white-50"
                    disabled={isWaiting1}
                    onClick={onStartInterviewClick}
                  />
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default StartInterviewDialogue;
