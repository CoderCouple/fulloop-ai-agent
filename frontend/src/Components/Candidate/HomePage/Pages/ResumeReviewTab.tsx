import { CANDIDATE_HOME_SCREEN_TABS } from "@src/Shared/const";
import { IRootState } from "@src/store/store";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import JobTemplateDropdown from "@src/Shared/JobTemplateDropdown/JobTemplateDropdown";
import { fontSizes } from "@src/Shared/fontSizes";
import JobOverview from "@src/Components/CandidateApplication/Pages/JobOverview";
import FileUploadCard from "@src/Shared/FileUploadCard/FileUploadCard";
import { useUser } from "@clerk/clerk-react";
import Button from "@src/Shared/Button/Button";
import {
  fetchCadidateDetails,
  postCandidateResume,
  updateJobId,
} from "@src/Components/Candidate/common/API";
import Spinner from "@src/Shared/Spinner/Spinner";
import useNavigation from "@src/Components/Candidate/common/Navigation/Navigation";
import FeedbackPage from "@src/Components/Candidate/HomePage/common/FeedbackPage";

interface ResumeReviewTabProps {
  candidateId: string;
  jobId: string;
}

const ResumeReviewTab: React.FC<ResumeReviewTabProps> = ({
  candidateId,
  jobId,
}) => {
  const { navigateToHomePageTab } = useNavigation();
  const { user } = useUser();
  const dispatch = useDispatch();
  const jobDetails = useSelector((state: IRootState) => state.job.jobDetails);
  const [isApplicationSubmitted, setIsApplicationSubmitted] = useState(false);
  const [resume, setResume] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedDropDownJobId, setDropDownJobId] = useState<string>(
    jobId || jobDetails[0].jobId
  );
  const resumeFeedbackScreen = useSelector(
    (state: IRootState) => state.session.isResumeReviewed
  );

  useEffect(() => {
    navigateToHomePageTab(
      CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW,
      selectedDropDownJobId,
      candidateId
    );
  }, [candidateId, selectedDropDownJobId]);

  const handleFileUpload = (file: File) => {
    setResume(file);
  };

  const handleResumeSubmit = async () => {
    try {
      if (
        !isApplicationSubmitted &&
        candidateId &&
        resume &&
        selectedDropDownJobId
      ) {
        setLoading(true);
        await postCandidateResume(selectedDropDownJobId, candidateId, resume);
        setIsApplicationSubmitted(true);
        await updateJobId(selectedDropDownJobId, candidateId);
        if (user?.id) {
          fetchCadidateDetails(
            dispatch,
            navigateToHomePageTab,
            user?.id,
            CANDIDATE_HOME_SCREEN_TABS.RESUME_REVIEW
          );
        }
        setLoading(false);
      }
    } catch (error) {
      setIsApplicationSubmitted(false);
      alert("Error submitting the resume");
    }
  };

  if (loading) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
        <Spinner height={28} width={28} />
      </div>
    );
  }
  return (
    <div>
      {!resumeFeedbackScreen && (
        <div className="">
          {jobDetails && (
            <div className="flex w-full">
              <div className="w-2/4">
                <span className="flex xl:before:mx-3.5">
                  <p
                    className={`${fontSizes["heading-6"]} text-nowrap mr-10 ml-1 mb-4 p-2`}>
                    Select the Job Role:
                  </p>
                  <JobTemplateDropdown
                    jobDetails={jobDetails || []}
                    selectedJobId={selectedDropDownJobId}
                    setSelectedJobId={setDropDownJobId}
                  />
                </span>
              </div>
            </div>
          )}
          <div>
            {jobDetails && selectedDropDownJobId && (
              <div>
                <JobOverview
                  jobDetail={
                    jobDetails.find(
                      (job) => job.jobId === selectedDropDownJobId
                    ) || null
                  }
                />
              </div>
            )}
          </div>
          {selectedDropDownJobId && (
            <div>
              <div className=" pb-6 bg-white-50 -mt-4 py-8 px-10 rounded-lg">
                <FileUploadCard
                  onFileUpload={handleFileUpload}
                  placeHolderName={"Resume"}
                />
              </div>
              <div className="flex justify-center pb-2 bg-white-50 -mt-4 py-8 px-10 rounded-lg">
                <Button
                  title="Submit Resume"
                  onClick={handleResumeSubmit}
                  disabled={
                    isApplicationSubmitted || !resume || !selectedDropDownJobId
                  }
                />
              </div>
            </div>
          )}
        </div>
      )}
      {resumeFeedbackScreen && <FeedbackPage />}
    </div>
  );
};

export default ResumeReviewTab;
