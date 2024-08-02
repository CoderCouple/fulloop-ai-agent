import Splitter from "@src/Shared/Splitter/Splitter";
import { useSelector } from "react-redux";
import CodingWindow from "./CodingWindow";
import TranscriptTab from "./TranscriptTab";
import { B2BRootState } from "../../b2bStore";
import CodingMetric from "./CodingMetric";
import { CodingTabDataType } from "../IndividualCandidateSummary";

interface IndividualCandidateCodingProps {
  CodingTabData: CodingTabDataType;
}

const IndividualCandidateCoding = ({
  CodingTabData,
}: IndividualCandidateCodingProps) => {
  const selectedCandidateId = useSelector(
    (state: B2BRootState) => state.candidateSummary.selectedCandidateId
  );
  const codingScores = useSelector(
    (state: B2BRootState) =>
      state.candidateSummary.candidateSummaries.filter(
        (candidateSummary) =>
          candidateSummary.candidateDetails.candidateId === selectedCandidateId
      )[0]?.evaluationScores.codingScores
  );

  const codingFeedback = useSelector(
    (state: B2BRootState) =>
      state.candidateSummary.candidateSummaries.find(
        (candidateSummary) =>
          candidateSummary.candidateDetails.candidateId === selectedCandidateId
      )?.evaluationFeedbacks.codingFeedback
  );

  const CodingMetricsData = [
    {
      title: "Problem Solving",
      idealScore: 7,
      score: codingScores?.problemSolving ?? 0,
      feedback: codingFeedback?.problemSolving ?? "",
    },
    {
      title: "Coding",
      idealScore: 7,
      score: codingScores?.coding ?? 0,
      feedback: codingFeedback?.coding ?? "",
    },
    {
      title: "Debugging",
      idealScore: 6,
      score: codingScores?.debugging ?? 0,
      feedback: codingFeedback?.debugging ?? "",
    },
    {
      title: "Optimization",
      idealScore: 7,
      score: codingScores?.optimization ?? 0,
      feedback: codingFeedback?.optimization ?? "",
    },
    {
      title: "Communication",
      idealScore: 7,
      score: codingScores?.communication ?? 0,
      feedback: codingFeedback?.communication ?? "",
    },
    {
      title: "Time Management",
      idealScore: 7,
      score: codingScores?.timeManagement ?? 0,
      feedback: codingFeedback?.timeManagement ?? "",
    },
  ];

  return (
    <>
      <div>
        <div className="bg-white-50 p-4 rounded-lg grid grid-cols-3 gap-3">
          {CodingMetricsData.map((metric) => (
            <CodingMetric
              title={metric.title}
              idealScore={metric.idealScore}
              score={metric.score}
              feedback={metric.feedback}
            />
          ))}
        </div>
      </div>
      <div>
        <div className="bg-white-50 p-4 rounded-lg h-[60vh]">
          <Splitter
            LeftComp={<CodingWindow code={`${CodingTabData.code}`} />}
            RightComp={<TranscriptTab messages={CodingTabData.conversation} />}
          />
        </div>
      </div>
    </>
  );
};

export default IndividualCandidateCoding;
