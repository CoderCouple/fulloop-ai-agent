import ProfileInfoView from "./ProfileInfoView";
import { CandidateSummary } from "@src/store/features/candidateSummarySlice";

interface ProfileInfoProps {
  candidateSummary: CandidateSummary;
}

const ProfileInfo = ({ candidateSummary }: ProfileInfoProps) => {
  const name = candidateSummary.candidateDetails.name || "";
  const workExperience =
    candidateSummary.candidateDetails.resumeDetails.workExperience
      .map((experience) => experience.company)
      .slice(0, 3) || [];
  const expertise =
    candidateSummary.candidateDetails.resumeDetails.topSkills.slice(0, 3) || [];
  const email = candidateSummary.candidateDetails.email || "";
  const phone = candidateSummary.candidateDetails.contact || "";
  const workExperienceYears =
    candidateSummary.candidateDetails.workExperience || "";

  return (
    <>
      <ProfileInfoView
        name={name}
        workExperience={workExperience}
        skills={expertise}
        email={email}
        phone={phone}
        workExperienceYears={String(workExperienceYears)}
      />
    </>
  );
};

export default ProfileInfo;
