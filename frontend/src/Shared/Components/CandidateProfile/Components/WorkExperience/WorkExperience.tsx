import WorkExperienceView from "./WorkExperienceView";
import { CandidateSummary } from "@src/store/features/candidateSummarySlice";

interface WorkExperienceProps {
  candidateSummary: CandidateSummary;
}

const WorkExperience = ({ candidateSummary }: WorkExperienceProps) => {
  return (
    <>
      <WorkExperienceView />
    </>
  );
};

export default WorkExperience;
