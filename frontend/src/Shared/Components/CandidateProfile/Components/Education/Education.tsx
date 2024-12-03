import EducationView from "./EducationView";
import { CandidateSummary } from "@src/store/features/candidateSummarySlice";

interface EducationProps {
  candidateSummary: CandidateSummary;
}

const Education = ({ candidateSummary }: EducationProps) => {
  return (
    <>
      <EducationView />
    </>
  );
};

export default Education;
