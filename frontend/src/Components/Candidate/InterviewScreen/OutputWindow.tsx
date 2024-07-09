import { Judge0Status } from "@src/Shared/const";
import { decode } from "@src/api/API";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";

interface OutputWindowProps {
  showOutputWindow: boolean;
  isCodeRunning: boolean;
}

const OutputWindow = ({
  showOutputWindow,
  isCodeRunning,
}: OutputWindowProps) => {
  const code = useSelector((state: IRootState) => state.session.code);
  const standardError_ = code.standardError;
  const errorMessage = code.errorMessage;
  const statusId = code.statusId;
  const acceptedOutput = code.output;
  const compileErrorMessage = code.compileErrorMessage;

  return (
    <>
      {showOutputWindow && (
        <div className="overflow-hidden rounded-lg bg-white border border-solid max-h-[32vh]">
          <div className="px-4 py-5 sm:p-6">
            {isCodeRunning ? (
              <>
                <div className="flex h-10 w-40 bg-gray-300 rounded-lg animate-pulse dark:bg-gray-300" />
                <div className="flex h-[10vh] bg-gray-300 rounded-lg animate-pulse dark:bg-gray-300 mt-4 " />
                <span className="sr-only">Loading...</span>
              </>
            ) : statusId ? (
              statusId === Judge0Status.ACCEPTED ? (
                <div>
                  <div className="text-2xl font-semibold pb-4 text-green-600">
                    Accepted
                  </div>
                  <div className="whitespace-pre-wrap text-green-700 bg-green-200 p-3 rounded-lg">
                    {acceptedOutput}
                  </div>
                </div>
              ) : (
                <div className="">
                  <div className="text-2xl font-semibold pb-4 text-red-600">
                    Error
                  </div>
                  <div className="bg-red-300 p-3 rounded-lg text-red-700 overflow-y-scroll max-h-[20vh]">
                    <div>{decode(errorMessage)}</div>
                    <div className="whitespace-pre-wrap">{standardError_}</div>
                    <div className="whitespace-pre-wrap">
                      {compileErrorMessage}
                    </div>
                  </div>
                </div>
              )
            ) : (
              <>Run Code to see status</>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default OutputWindow;
