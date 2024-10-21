import { Fragment } from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import { CheckIcon } from "@heroicons/react/24/outline";
import { logEvents } from "@src/firebase/service/TelemetryService";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";
import { useAuth } from "@clerk/clerk-react";
import Spinner from "@src/Shared/Spinner/Spinner";
import { InterviewTypes } from "@src/Shared/const";
import Button from "@src/Shared/Button/Button";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";

interface EndInternInterviewProps {
  open: boolean;
  closeModal: () => void;
  isWaiting: boolean;
}

const EndInternInterview = ({
  open,
  isWaiting,
  closeModal,
}: EndInternInterviewProps) => {
  const { signOut } = useAuth();
  const { navigateToCodingInterview, getJobId, getCandidateId } =
    useNavigation();
  const interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  const sessionId = useSelector((state: IRootState) => state.session.id);
  const isInternInterviewMode =
    interviewType === InterviewTypes.SCREENING_INTERVIEW;
  const onClickButton = () => {
    const event = {
      name: "Exit Interview",
      type: "BUTTON_CLICK",
      timestamp: new Date().toISOString(),
      details: `Button with title Exit Interview  was clicked.`,
    };
    logEvents(event, sessionId);
    signOut();
    window.location.assign("/");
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
          leaveTo="opacity-0">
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
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95">
              <DialogPanel className="relative transform overflow-hidden rounded-lg bg-white-50 px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-sm sm:p-6">
                <div>
                  {isWaiting ? (
                    <div className="flex justify-center flex-col items-center">
                      <Spinner height={12} width={12} />
                      <p className="mt-5">Saving Interview</p>
                      <p>
                        This may take upto 30 seconds, so please don't close the
                        browser or refresh the page.
                      </p>
                    </div>
                  ) : (
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                      <CheckIcon
                        className="h-6 w-6 text-green-600"
                        aria-hidden="true"
                      />
                    </div>
                  )}
                  <div className="mt-3 text-center sm:mt-5">
                    {isWaiting ? (
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900">
                        Submiting interview . . .
                      </DialogTitle>
                    ) : (
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900">
                        Interview Submitted !
                      </DialogTitle>
                    )}
                    <div className="mt-2">
                      {isInternInterviewMode ? (
                        <p className="text-sm text-gray-500">
                          Thank you for your time and patience. We will review
                          your interview and application and get back to you as
                          soon as possible. In the mean time you can try out
                          mock interviews
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500">
                          Thank you for your time and patience. Please go to the
                          feedback page to see the detailed feedback of your
                          mock interview
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex w-full mt-5 sm:mt-6">
                  {isInternInterviewMode ? (
                    <Button
                      onClick={onClickButton}
                      title="Exit"
                      disabled={isWaiting}
                      className="w-full flex justify-center"
                    />
                  ) : (
                    <Button
                      title="Go to feedback"
                      className="flex justify-center w-full"
                      onClick={() => {
                        navigateToCodingInterview(getJobId(), getCandidateId());
                        closeModal();
                      }}
                      disabled={isWaiting}
                    />
                  )}
                </div>
              </DialogPanel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default EndInternInterview;
