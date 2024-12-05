import { CandidateSummary } from "@src/Components/Client/Store/candidateSummarySlice";
import WorkExperienceView from "./WorkExperienceView";

interface WorkExperienceProps {
  candidateSummary: CandidateSummary;
}

const WorkExperience = ({ candidateSummary }: WorkExperienceProps) => {
  return (
    <>
      <WorkExperienceView
        workExperience={
          candidateSummary.candidateDetails.resumeDetails.workExperience
        }
      />
    </>
  );
};

export default WorkExperience;
