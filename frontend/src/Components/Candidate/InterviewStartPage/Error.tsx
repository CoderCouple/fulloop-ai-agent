import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XCircleIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import { logEvents } from "@src/firebase/service/TelemetryService";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";

interface ErrorMessageProps {
  open: boolean;
}

//@ts-ignore
const ErrorMessage = ({ open }: ErrorMessageProps) => {
  const navigate = useNavigate();
  //@ts-ignore
  const onClickButton = () => {
    navigate(PATHS.INTERVIEW_START);
    const sessionId = useSelector((state: IRootState) => state.session.id);
    const event = {
      name: "title",
      type: "BUTTON_CLICK",
      timestamp: new Date().toISOString(),
      details: `Website is down!! Error was displayed.`,
    };
    logEvents(event, sessionId);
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
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white-50 px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-sm sm:p-6">
                <div>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                    <XCircleIcon
                      className="h-6 w-6 text-red-600"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-3 text-center sm:mt-5">
                    <Dialog.Title
                      as="h3"
                      className="text-base font-semibold leading-6 text-gray-900"
                    >
                      : System Notice :
                    </Dialog.Title>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        We are experiencing heavy traffic and some delays, so
                        please try again in 24 hours!! Apologies for the
                        inconvenience. If you are here for screening interview,
                        we will extend the expiration of your invite code till
                        the end of weekend.
                      </p>
                    </div>
                  </div>
                </div>
                {/*<div className="mt-5 sm:mt-6">
                  { <button
                    type="button"
                    className="inline-flex w-full justify-center rounded-md bg-main-color-900 px-3 py-2 text-sm font-semibold text-white-50 shadow-sm"
                    onClick={onClickButton}
                  >
                    Try Mock Interviews
                  </button> }
                </div>*/}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default ErrorMessage;
