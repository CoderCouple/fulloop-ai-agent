import { CheckCircleIcon } from "@heroicons/react/20/solid";
import Button from "@src/Shared/Button/Button";
import { useDispatch } from "react-redux";
import { setPreScreeningInterviewStatus } from "@src/store/features/sessionSlice";
import { INTERVIEW_STATUS } from "@src/Components/Candidate/Prescreen/Const";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";

const EndPage = () => {
  const { navigateToPreScreeningInterview, getJobId, getCandidateId } =
    useNavigation();
  const dispatch = useDispatch();

  const navigateToPreScreeningFeedback = () => {
    dispatch(setPreScreeningInterviewStatus(INTERVIEW_STATUS.INTERVIEW_ENDED));
    navigateToPreScreeningInterview(getJobId(), getCandidateId());
  };

  return (
    <div className="mx-8 mt-4">
      <div className="overflow-hidden rounded-lg bg-white-50 shadow h-[80vh]">
        <div className="px-4 flex justify-center items-center h-full">
          <div className="items-center flex flex-col">
            <CheckCircleIcon className="h-20 w-20 text-green-400" />
            <div className="font-semibold text-2xl">Thank You</div>
            <div className="mt-12 w-[45vh]">
              <Button
                title="Go to feedback"
                className="flex justify-center h-[5vh] w-full"
                onClick={navigateToPreScreeningFeedback}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EndPage;
