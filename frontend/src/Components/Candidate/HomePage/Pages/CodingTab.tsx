import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import { INTERVIEW_STATUS } from "@src/Components/Candidate/Prescreen/Const";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import FeedbackPage from "@src/Components/Candidate/HomePage/common/FeedbackPage";
import InterviewStartPage from "@src/Components/Candidate/InterviewStartPage/InterviewStartPage";
import { CODING_INTRO_VIDEO_ID } from "@src/Components/Candidate/Const";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";

interface CodingTabProps {
  candidateId: string;
  jobId: string;
}

const CodingTab: React.FC<CodingTabProps> = ({ candidateId, jobId }) => {
  const { navigateToHomePageTab, getInterviewCode } = useNavigation();
  const currentTab = CANDIDATE_HOME_SCREEN_TABS.CODING;
  const codingInterviewCode =
    useSelector((state: IRootState) => state.session.codingInterviewCode) ||
    getInterviewCode();
  const InterviewStatus = useSelector(
    (state: IRootState) => state.session.codingInterviewStatus
  );

  useEffect(() => {
    if (candidateId && jobId) {
      navigateToHomePageTab(
        CANDIDATE_HOME_SCREEN_TABS.CODING,
        jobId,
        candidateId
      );
    }
  }, [jobId, candidateId]);

  return (
    <div>
      {InterviewStatus !== INTERVIEW_STATUS.INTERVIEW_ENDED && (
        <InterviewStartPage
          currentTab={currentTab}
          introVideoId={CODING_INTRO_VIDEO_ID}
          interviewCode={codingInterviewCode}
        />
      )}
      <div>
        {InterviewStatus === INTERVIEW_STATUS.INTERVIEW_ENDED && (
          <FeedbackPage />
        )}
      </div>
    </div>
  );
};

export default CodingTab;
