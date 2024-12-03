import { useLocation } from "react-router-dom";
import CandidateProfileView from "./CandidateProfileView";
import { CandidateSummary } from "@src/store/features/candidateSummarySlice";

const CandidateProfile = () => {
  const { state } = useLocation() as {
    state: { candidateSummary: CandidateSummary };
  };
  const candidateSummary = state.candidateSummary || {};
  const workExperience =
    candidateSummary.candidateDetails.resumeDetails.workExperience.map(
      (experience) => experience.company
    ) || [];

  return (
    <div>
      <CandidateProfileView candidateSummary={candidateSummary} />
    </div>
  );
};

export default CandidateProfile;
