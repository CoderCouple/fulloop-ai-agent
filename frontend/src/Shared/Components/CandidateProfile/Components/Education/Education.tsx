import { CandidateSummary } from "@src/store/features/candidateSummarySlice";
import EducationView from "./EducationView";

interface EducationProps {
  candidateSummary: CandidateSummary;
}

const Education = ({ candidateSummary }: EducationProps) => {
  const university =
    candidateSummary.candidateDetails.resumeDetails.university || "";
  const highestDegree =
    candidateSummary.candidateDetails.resumeDetails.highestDegree || "";
  const courses = candidateSummary.candidateDetails.resumeDetails.course || [];
  return (
    <>
      <EducationView
        university={String(university)}
        highestDegree={highestDegree}
        courses={courses}
      />
    </>
  );
};

export default Education;
