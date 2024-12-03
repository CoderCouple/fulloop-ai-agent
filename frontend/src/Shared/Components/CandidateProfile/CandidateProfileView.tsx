import Education from "./Components/Education/Education";
import StepperView from "./Components/StepperView";
import ProfileInfo from "./Components/ProfileInfo/ProfileInfo";
import WorkExperience from "./Components/WorkExperience/WorkExperience";
import { CandidateSummary } from "@src/store/features/candidateSummarySlice";

interface CandidateProfileViewProps {
  candidateSummary?: CandidateSummary;
}

const CandidateProfileView = ({
  candidateSummary,
}: CandidateProfileViewProps) => {
  if (!candidateSummary) {
    return <></>;
  }

  return (
    <>
      <ProfileInfo candidateSummary={candidateSummary} />
      <StepperView />
      <WorkExperience candidateSummary={candidateSummary} />
      <Education candidateSummary={candidateSummary} />
    </>
  );
};

export default CandidateProfileView;
