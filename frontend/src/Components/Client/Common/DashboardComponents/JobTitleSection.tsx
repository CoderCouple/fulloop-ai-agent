import { JobDetails } from "../../Store/jobSlice";
import CompanyLogoSection from "../CompanyLogoSection/CompanyLogoSection";

interface JobTitleSectionProps {
    job: JobDetails | undefined;
    isGodModeOn: boolean;
  }
  
  const JobTitleSection: React.FC<JobTitleSectionProps> = ({ job, isGodModeOn }) => {
    if (!job) return null;
  
    return (
      <div className="flex items-center mb-5 sticky -top-0 z-10 bg-white-50">
        <div>
          <CompanyLogoSection isGodModeOn={isGodModeOn} />
        </div>
        <div className="font-bold text-black-950 text-2xl mt-1 mb-2">
          <span className="px-2 py-0.5 bg-gradient-to-r from-black-950 via-black-950 to-black-950 text-transparent bg-clip-text">
            {job.title}
          </span>
        </div>
      </div>
    );
  };
  
  export default JobTitleSection;