import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import { INTERVIEW_STATUS } from "@src/Components/Candidate/Prescreen/Const";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import FeedbackPage from "@src/Components/Candidate/HomePage/common/FeedbackPage";
import { PRESCREENING_INTRO_VIDEO_ID } from "@src/Components/Candidate/Const";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";
import InterviewStartPage from "@src/Components/Candidate/InterviewStartPage/InterviewStartPage";

interface PreScreeningTabProps {
  candidateId: string;
  jobId: string;
}

const PreScreeningTab: React.FC<PreScreeningTabProps> = ({
  candidateId,
  jobId,
}) => {
  const { navigateToHomePageTab, getInterviewCode } = useNavigation();
  const currentTab = CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW;
  const preScreeningInterviewCode =
    useSelector(
      (state: IRootState) => state.session.preScreeningInterviewCode
    ) || getInterviewCode();
  const InterviewStatus = useSelector(
    (state: IRootState) => state.session.preScreeningInterviewStatus
  );

  useEffect(() => {
    if (candidateId && jobId) {
      navigateToHomePageTab(
        CANDIDATE_HOME_SCREEN_TABS.SCREENING_INTERVIEW,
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
          introVideoId={PRESCREENING_INTRO_VIDEO_ID}
          interviewCode={preScreeningInterviewCode}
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

export default PreScreeningTab;
