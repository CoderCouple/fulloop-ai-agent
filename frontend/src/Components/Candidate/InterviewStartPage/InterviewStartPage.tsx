import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import YouTubeEmbed from "@src/Components/Candidate/common/YouTubeEmbed/YouTubeEmbed";
import InterviewCodeInput from "@src/Components/Candidate/common/InterviewCodeInput/InterviewCodeInput";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";
import ChooseLanguage from "@src/Components/Candidate/InterviewStartPage/ChooseLanguage";
import QuestionSelection from "@src/Components/Candidate/InterviewStartPage/QuestionSelection";
import { isGodMode } from "@src/Components/Client/Dashboard/WhiteList/WhiteList";
import usePreptor from "@src/Components/Candidate/common/Preptor/Preptor2";
import { MAX_SCREEN_LIMIT_FOR_INTERVIEWS } from "@src/Components/Candidate/Const";

interface InterviewStartPageProps {
  currentTab: CANDIDATE_HOME_SCREEN_TABS;
  introVideoId: string;
  interviewCode: string;
}

const InterviewStartPage: React.FC<InterviewStartPageProps> = ({
  currentTab,
  introVideoId,
  interviewCode,
}) => {
  const { questionBank } = usePreptor();
  const showInterviewStart =
    window.innerWidth < MAX_SCREEN_LIMIT_FOR_INTERVIEWS;
  const email = useSelector((state: IRootState) => state.user.email);

  if (showInterviewStart) {
    return (
      <div className="h-[70vh] flex justify-center items-center text-xl font-semibold">
        Please login from your computer
      </div>
    );
  }
  return (
    <div>
      <div className="mt-4 flex justify-center mb-4">
        <>
          <YouTubeEmbed videoId={introVideoId} />
        </>
      </div>
      <div className="flex justify-end space-x-4">
        {currentTab === CANDIDATE_HOME_SCREEN_TABS.CODING && (
          <div className="w-3/6">
            <ChooseLanguage />
            {isGodMode(email) && (
              <QuestionSelection questionBank={questionBank} />
            )}
          </div>
        )}
        <div className="w-3/6">
          <InterviewCodeInput
            activeTab={currentTab}
            interviewCode={interviewCode}
          />
        </div>
      </div>
    </div>
  );
};

export default InterviewStartPage;
