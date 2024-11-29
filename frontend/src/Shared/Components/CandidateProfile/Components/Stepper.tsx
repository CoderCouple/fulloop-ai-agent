import { CheckCircleIcon } from "@heroicons/react/20/solid";

const Stepper = () => {
  return (
    <div className="mx-3 mt-2 bg-white-50 rounded-lg shadow-md overflow-hidden">
      <div className="px-4 py-4 sm:px-6 lg:px-8">
        <ol className="flex items-center justify-betwee mx-[4%]">
          <li className="relative flex items-center">
            <div className="flex flex-col items-center">
              <div>
                <CheckCircleIcon className="w-10 h-10 text-primary-800" />
              </div>
            </div>
          </li>
          <div className="h-0.5 w-full bg-primary-600 mx-2" />
          <li className="relative flex items-center">
            <div className="flex flex-col items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 bg-primary-600 bg-white">
                <div className="h-2.5 w-2.5 rounded-full bg-white-50" />
              </div>
            </div>
          </li>
          <div className="h-0.5 w-full bg-primary-600 mx-2" />
          <li className="relative flex items-center">
            <div className="flex flex-col items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 bg-gray-300 bg-white">
                <div className="h-2.5 w-2.5 rounded-full bg-white-50 opacity-70" />
              </div>
            </div>
          </li>
          <div className="h-0.5 w-full bg-primary-600 mx-2" />
          <li className="relative flex items-center">
            <div className="flex flex-col items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 bg-gray-300 bg-white">
                <div className="h-2.5 w-2.5 rounded-full bg-white-50 opacity-70" />
              </div>
            </div>
          </li>
        </ol>
        <div className="flex justify-between">
          <div className="text-base font-semibold text-gray-500 mt-2">
            Resume Review
          </div>
          <div className="text-base font-semibold text-gray-500 mt-2">
            Screening Interview
          </div>
          <div className="text-base font-semibold text-gray-500 mt-2">
            Coding Interview
          </div>
          <div className="text-base font-semibold text-gray-500 mt-2">
            Publish Profile
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stepper;
