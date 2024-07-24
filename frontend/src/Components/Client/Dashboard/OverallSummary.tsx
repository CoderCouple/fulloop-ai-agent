import FeedbackCard from "@src/Shared/FeedbackCard/FeedbackCard";
import { useSelector } from "react-redux";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import { B2BRootState } from "../b2bStore";

// const preScreenScore = 78;
// const codingScore = 82;
// const resumeScore = 90;

const menuItems = [
  { label: "Option 1", href: "#option1_link" },
  { label: "Option 2", href: "#option2_link" },
  { label: "Option 3", href: "#option3_link" },
];
// const selectedCandidateId = useSelector((state: B2BRootState) => state.candidateSummary.selectedCandidateId)

export default function OverallSummary() {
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

  const resumeScore = candidate?.evaluationScores?.resumeScores.overall ?? 0;
  const preScreenScore =
    candidate?.evaluationScores.preScreeningScores?.overall ?? 0;
  const codingScore = candidate?.evaluationScores.codingScores?.overall ?? 0;

  const resumeScoreRounded = parseFloat(resumeScore.toFixed(2));
  const preScreenScoreRounded = parseFloat(preScreenScore.toFixed(2));
  const codingScoreRounded = parseFloat(codingScore.toFixed(2));

  const resumeScoreData = candidate?.evaluationScores.resumeScores;
  const preScreenScoreData = candidate?.evaluationScores.preScreeningScores;
  const codingScoreData = candidate?.evaluationScores.codingScores;

  const maxScore = 10;

  const preScreenProgressBarData = [
    {
      title: "Communication",
      value: preScreenScoreData?.communication ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Concept Clarity",
      value: preScreenScoreData?.conceptClarity ?? 0,
      max: maxScore,
      color: "#C22B20",
      backgroundColor: "#F9EAE9",
    },
    {
      title: "Primary Skill Level",
      value: preScreenScoreData?.primarySkillLevel ?? 0,
      max: maxScore,
      color: "#C22B20",
      backgroundColor: "#F9EAE9",
    },
    {
      title: "Resume Authenticity",
      value: preScreenScoreData?.resumeAuthenticity ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Subject Matter Expertise",
      value: preScreenScoreData?.subjectMatterExpertise ?? 0,
      max: maxScore,
      color: "#C22B20",
      backgroundColor: "#F9EAE9",
    },
  ];

  const codingProgressBarData = [
    {
      title: "Problem Solving",
      value: codingScoreData?.problemSolving ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Communication",
      value: codingScoreData?.communication ?? 0,
      max: maxScore,
      color: "#C22B20",
      backgroundColor: "#F9EAE9",
    },
    {
      title: "Debugging",
      value: codingScoreData?.debugging ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Optimization",
      value: codingScoreData?.optimization ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Time Management",
      value: codingScoreData?.timeManagement ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
  ];

  const resumeProgressBarData = [
    {
      title: "Job relevance",
      value: resumeScoreData?.relevanceToJD ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Education",
      value: resumeScoreData?.education ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Work Experience",
      value: resumeScoreData?.workExperience ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
    {
      title: "Certifications",
      value: resumeScoreData?.certifications ?? 0,
      max: maxScore,
      color: "#34A853",
      backgroundColor: "#EBF7EE",
    },
  ];

  const hasResumeScore = candidate.evaluationScores.resumeScores?.overall !== null && candidate.evaluationScores.resumeScores?.overall !== undefined && candidate.evaluationScores.resumeScores?.overall !== 0;
  const hasPreScreenScore = candidate.evaluationScores.preScreeningScores?.overall !== null && candidate.evaluationScores.preScreeningScores?.overall !== undefined && candidate.evaluationScores.preScreeningScores?.overall !== 0;
  const hasCodingScore = candidate.evaluationScores.codingScores?.overall !== null && candidate.evaluationScores.codingScores?.overall !== undefined && candidate.evaluationScores.codingScores?.overall !== 0;

  const scoreCount = [hasResumeScore, hasPreScreenScore, hasCodingScore].filter(Boolean).length;
  const widthClass = scoreCount === 1 ? 'w-1/3' : scoreCount === 2 ? 'w-2/3' : 'w-full';

  return (
    <>
      <div className={`flex flex-col lg:flex-row w-full space-y-4 lg:space-y-0 lg:space-x-4`}>
        {hasPreScreenScore && (
          <div className={`flex flex-1 ${widthClass}`}>
            <FeedbackCard
              title="Pre Screen interview"
              progressBarData={preScreenProgressBarData}
              menuItems={menuItems}
              score={preScreenScoreRounded}
              maxScore={maxScore}
            />
          </div>
        )}
        {hasCodingScore && (
          <div className={`flex flex-1 ${widthClass}`}>
            <FeedbackCard
              title="Coding interview"
              progressBarData={codingProgressBarData}
              menuItems={menuItems}
              score={codingScoreRounded}
              maxScore={maxScore}
            />
          </div>
        )}
        {hasResumeScore && (
          <div className={`flex flex-1 ${widthClass}`}>
            <FeedbackCard
              title="Resume"
              progressBarData={resumeProgressBarData}
              menuItems={menuItems}
              score={resumeScoreRounded}
              maxScore={maxScore}
            />
          </div>
        )}
      </div>
      {candidate.evaluationScores.preScreeningScores?.overall && (
        <div className="bg-white-50 rounded-lg p-4 mb-4 ">
          <div className="flex justify-between items-start mb-2 ">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-lg text-gray-900 py-2">
                Pre Screen
              </p>
              <div className="font-normal text-gray-700 py-2">
                {candidate?.evaluationFeedbacks.preScreeningFeedback.overall}
              </div>
              <div className="space-x-5 py-2">
                {preScreenProgressBarData.map((data, index) => (
                  <span
                    key={index}
                    style={{
                      color: data.color,
                      backgroundColor: data.backgroundColor,
                      padding: "4px 8px",
                      borderRadius: "9999px",
                      display: "inline-block",
                    }}
                  >
                    {data.title}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-center my-4 lg:my-0">
              <div style={{ width: 100, height: 100 }}>
                <CircularProgressbar
                  value={preScreenScoreRounded * 10}
                  text={`${preScreenScoreRounded * 10}%`}
                  styles={buildStyles({
                    pathColor: "#473BCE",
                    textColor: "#1D2939",
                    trailColor: "#d6d6d6",
                    textSize: "16px",
                  })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {candidate.evaluationScores.codingScores?.overall && (
        <div className="bg-white-50 rounded-lg p-4 mb-4 ">
          <div className="flex flex-col lg:flex-row justify-between items-start mb-2">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-lg text-gray-900 py-2">Coding</p>
              <div className="font-normal text-gray-700 py-2">
                {candidate?.evaluationFeedbacks.codingFeedback.overall}
              </div>
              <div className="space-x-5 py-2">
                {codingProgressBarData.map((data, index) => (
                  <span
                    key={index}
                    style={{
                      color: data.color,
                      backgroundColor: data.backgroundColor,
                      padding: "4px 8px",
                      borderRadius: "9999px",
                      display: "inline-block",
                    }}
                  >
                    {data.title}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-center my-4 lg:my-0">
              <div style={{ width: 100, height: 100 }}>
                <CircularProgressbar
                  value={codingScoreRounded * 10}
                  text={`${codingScoreRounded * 10}%`}
                  styles={buildStyles({
                    pathColor: "#473BCE",
                    textColor: "#1D2939",
                    trailColor: "#d6d6d6",
                    textSize: "16px",
                  })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {candidate.evaluationScores.resumeScores.overall && (
        <div className="bg-white-50 rounded-lg p-4 mb-4 ">
          <div className="flex flex-col lg:flex-row justify-between items-start mb-2">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-lg text-gray-900 py-2">Resume</p>
              <div className="font-normal text-gray-700 py-2">
                {candidate?.evaluationFeedbacks.resumeFeedback.overall}
              </div>
              <div className="space-x-5 py-2">
                {resumeProgressBarData.map((data, index) => (
                  <span
                    key={index}
                    style={{
                      color: data.color,
                      backgroundColor: data.backgroundColor,
                      padding: "4px 8px",
                      borderRadius: "9999px",
                      display: "inline-block",
                    }}
                  >
                    {data.title}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-center my-4 lg:my-0">
              <div style={{ width: 100, height: 100 }}>
                <CircularProgressbar
                  value={resumeScoreRounded * 10}
                  text={`${resumeScoreRounded * 10}%`}
                  styles={buildStyles({
                    pathColor: "#473BCE",
                    textColor: "#1D2939",
                    trailColor: "#d6d6d6",
                    textSize: "16px",
                  })}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
