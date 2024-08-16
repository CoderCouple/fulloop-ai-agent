import { useState, useEffect } from "react";
import Splitter from "@src/Shared/Splitter/Splitter";
import { useSelector } from "react-redux";
import CodingWindow from "./CodingWindow";
import TranscriptTab from "./TranscriptTab";
import { B2BRootState } from "../../b2bStore";
import CodingMetric from "./CodingMetric";
import { CodingTabDataType } from "../IndividualCandidateSummary";
import VideoPlayer from "../../Common/VideoPlayer/VideoPlayer";
import { fetchPreSignedUrl } from "../../api/API";
import { LayoutOffsets } from "../../Common/GetScreenDimensions/const";
import { useDynamicWidth } from "../../Common/GetScreenDimensions/GetScreenDimensions";

interface IndividualCandidateCodingProps {
  CodingTabData: CodingTabDataType;
  jobId: string | null;
  candidateId: string | null;
  interviewType: string;
}

const IndividualCandidateCoding = ({
  CodingTabData,
  jobId,
  candidateId,
  interviewType,
}: IndividualCandidateCodingProps) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    const getVideoUrl = async () => {
      if (jobId && candidateId) {
        // Check if jobId is not null
        try {
          const url = await fetchPreSignedUrl(
            jobId,
            candidateId,
            interviewType
          );
          if (url) {
            setVideoUrl(url);
          } else {
            setError("No video available");
          }
        } catch (error) {
          setError("Failed to fetch video URL");
        } finally {
          setLoading(false);
        }
      } else {
        setError("Job ID is missing");
        setLoading(false);
      }
    };

    getVideoUrl();
  }, [jobId, candidateId, interviewType]);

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

  const width = useDynamicWidth(LayoutOffsets.WidthOffset)

  return (
    <div style={{ width: `${width}px` }} className="">
      <div>
        <div className="bg-white-50 p-4 rounded-lg grid grid-cols-3 gap-3">
          {CodingMetricsData.map((metric, index) => (
            <CodingMetric
              key={index} // Add a unique key prop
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
      {!loading && videoUrl && (
        <div className="bg-white-50 p-4 rounded-lg h-auto">
          <VideoPlayer videoUrl={videoUrl} />
        </div>
      )}
      {!loading && error && <p>{error}</p>}
    </div>
  );
};

export default IndividualCandidateCoding;
