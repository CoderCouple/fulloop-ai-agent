import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import IndividualCandidateSummary from "@src/Components/Client/CandidatePage/IndividualCandidateSummary";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";

interface FeedbackTabProps {
  candidateId: string;
  jobId: string;
}

const FeedbackTab: React.FC<FeedbackTabProps> = ({ candidateId, jobId }) => {
  const { navigateToHomePageTab } = useNavigation();
  useEffect(() => {
    if (candidateId && jobId) {
      navigateToHomePageTab(
        CANDIDATE_HOME_SCREEN_TABS.FEEDBACK,
        jobId,
        candidateId
      );
    }
  }, [jobId, candidateId]);
  const feedbackStatus = useSelector(
    (state: IRootState) => state.session.isFeedbackAvailable
  );

  return (
    <div>
      {feedbackStatus && (
        <IndividualCandidateSummary isCandidateSideView={true} />
      )}
    </div>
  );
};

export default FeedbackTab;
