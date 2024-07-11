import { useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import CodingMetric from "../CodingTab/CodingMetric";

const IndividualResumeTab = () => {
  const selectedCandidateId = useSelector(
    (state: B2BRootState) => state.candidateSummary.selectedCandidateId
  );

  const candidate = useSelector(
    (state: B2BRootState) =>
      state.candidateSummary.candidateSummaries.filter(
        (candidateSummary) =>
          candidateSummary.candidateDetails.candidateId === selectedCandidateId
      )[0]
  );

  const ResumeMetricsMock = [
    {
      title: "Relevance to JD",
      idealScore: 7,
      score: candidate?.evaluationScores.resumeScores.relevanceToJD,
      feedback: candidate?.evaluationFeedbacks.resumeFeedback.relevanceToJD,
    },
    {
      title: "Education",
      idealScore: 7,
      score: candidate?.evaluationScores.resumeScores.education,
      feedback: candidate?.evaluationFeedbacks.resumeFeedback.education,
    },
    {
      title: "Work Experience",
      idealScore: 6,
      score: candidate?.evaluationScores.resumeScores.workExperience,
      feedback: candidate?.evaluationFeedbacks.resumeFeedback.workExperience,
    },
    {
      title: "Certifications",
      idealScore: 7,
      score: candidate?.evaluationScores.resumeScores.certifications,
      feedback: candidate?.evaluationFeedbacks.resumeFeedback.certifications,
    },
  ];

  // Function to get the formatted work experience string
  const getFormattedWorkExperience = () => {
    if (candidate?.candidateDetails.resumeDetails.workExperience) {
      return candidate.candidateDetails.resumeDetails.workExperience
        .map(
          (experience) =>
            `${experience.company} (${experience.jobTitle || "No Job Title"})`
        )
        .join(", ");
    }
    return "";
  };

  return (
    <div>
      <div className="bg-white-50 p-4 rounded-lg grid grid-cols-3 gap-3">
        {ResumeMetricsMock.map((metric) => (
          <CodingMetric
            key={metric.title}
            title={metric.title}
            idealScore={metric.idealScore}
            score={metric.score}
            feedback={metric.feedback}
          />
        ))}
      </div>
      <div>
        <div className="bg-white-50 p-4 rounded-lg mt-4">
          <h3 className="text-xl font-semibold mb-4">Resume Metric</h3>
          <div className="grid grid-cols-2 gap-4 text-gray-600">
            <div className="font-semibold text-gray-500">Work Experience</div>
            <div>
              {candidate?.candidateDetails.workExperience}
              {" years"}
            </div>

            <div className="font-semibold text-gray-500">
              Previous Experience
            </div>
            <div>{getFormattedWorkExperience()}</div>

            <div className="font-semibold text-gray-500">Highest Degree</div>
            <div>{candidate?.candidateDetails.resumeDetails.highestDegree}</div>

            <div className="font-semibold text-gray-500">Education</div>
            <div>{candidate?.candidateDetails.resumeDetails.university}</div>

            <div className="font-semibold text-gray-500">Skills</div>
            <div>
              {candidate?.candidateDetails.resumeDetails.topSkills.join(", ")}
            </div>
          </div>
        </div>

        {/* Resume Scores Section */}

        {/* Resume Viewer Section */}
        <div className="bg-white-50 p-4 rounded-lg mt-5">
          <h3 className="text-xl font-semibold mb-4">Resume</h3>
        </div>
      </div>
    </div>
  );
};

export default IndividualResumeTab;
