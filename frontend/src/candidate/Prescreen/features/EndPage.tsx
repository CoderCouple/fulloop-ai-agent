import { CheckCircleIcon } from "@heroicons/react/20/solid";

const EndPage = () => {
  return (
    <div className="mx-8 mt-4">
      <div className="overflow-hidden rounded-lg bg-white-50 shadow h-[80vh]">
        <div className="px-4 flex justify-center items-center h-full">
          <div className="items-center flex flex-col">
            <CheckCircleIcon className="h-20 w-20 text-green-400" />
            <div className="font-semibold text-2xl">Thank You</div>
            <div className="text-md text-black-400">
              This interview has ended, the recruiter will reach out to you with
              further steps
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EndPage;
