import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { B2BRootState } from "../b2bStore";
import {
  fetchPreScreenDetails,
  PreScreenDetails,
  fetchPreSignedUrl,
} from "./../api/API";
import { setPreScreenDetails } from "../Store/PreScreenDetailSlice";
import CodingMetric from "./CodingTab/CodingMetric";
import QuestionAnswerCard from "./PreScreeningTab/QuestionCard";
import { InterviewerSection } from "./PreScreeningTab/InterviewerSection";
import VideoPlayer from "../Common/VideoPlayer/VideoPlayer"; // Import the VideoPlayer component

const IndividualCandidatePreScreen: React.FC<{
  jobId: string;
  candidateId: string;
  interviewType: string; // Added interviewType prop
}> = ({ jobId, candidateId, interviewType }) => {
  const dispatch = useDispatch();

  // Fetch the pre-screening details from the Redux store
  const preScreenDetails = useSelector(
    (state: B2BRootState) => state.preScreenDetail.preScreenDetails
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    const getData = async () => {
      try {
        const data = await fetchPreScreenDetails(jobId, candidateId);
        dispatch(setPreScreenDetails(data.result.preScreenDetails));

        // Fetch the pre-signed URL for the pre-screen video using interviewType prop
        const url = await fetchPreSignedUrl(jobId, candidateId, interviewType);
        if (url) {
          setVideoUrl(url);
        } else {
          setError(new Error("No pre-screen video available"));
        }

        setLoading(false);
      } catch (error) {
        if (error instanceof Error) {
          setError(error);
        } else {
          setError(new Error("An unknown error occurred"));
        }
        setLoading(false);
      }
    };
    getData();
  }, [jobId, candidateId, interviewType, dispatch]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!preScreenDetails) return null;

  const PreScreenMetricsMock = [
    {
      title: "Communication",
      idealScore: 7,
      score: preScreenDetails?.evaluation?.preScreeningScores?.communication,
      feedback:
        preScreenDetails?.evaluation?.preScreeningFeedback?.communication,
    },
    {
      title: "Concept Clarity",
      idealScore: 7,
      score: preScreenDetails?.evaluation?.preScreeningScores?.conceptClarity,
      feedback:
        preScreenDetails?.evaluation?.preScreeningFeedback?.conceptClarity,
    },
    {
      title: "Overall",
      idealScore: 7,
      score: preScreenDetails?.evaluation?.preScreeningScores?.overall,
      feedback: preScreenDetails?.evaluation?.preScreeningFeedback?.overall,
    },
    {
      title: "Primary Skill Level",
      idealScore: 7,
      score:
        preScreenDetails?.evaluation?.preScreeningScores?.primarySkillLevel,
      feedback:
        preScreenDetails?.evaluation?.preScreeningFeedback?.primarySkillLevel,
    },
    {
      title: "Resume Authenticity",
      idealScore: 7,
      score:
        preScreenDetails?.evaluation?.preScreeningScores?.resumeAuthenticity,
      feedback:
        preScreenDetails?.evaluation?.preScreeningFeedback?.resumeAuthenticity,
    },
    {
      title: "Subject Matter Expertise",
      idealScore: 7,
      score:
        preScreenDetails?.evaluation?.preScreeningScores
          ?.subjectMatterExpertise,
      feedback:
        preScreenDetails?.evaluation?.preScreeningFeedback
          ?.subjectMatterExpertise,
    },
  ];

  return (
    <>
      <InterviewerSection />
      {!loading && videoUrl && (
        <div className="bg-white-50 p-4 rounded-lg h-auto">
          <VideoPlayer videoUrl={videoUrl} />
        </div>
      )}
      <div>
        <div className="bg-white-50 p-4 rounded-lg grid grid-cols-3 gap-3">
          {PreScreenMetricsMock.map((metric) => (
            <CodingMetric
              key={metric.title}
              title={metric.title}
              idealScore={metric.idealScore}
              score={metric.score ?? null}
              feedback={metric.feedback}
            />
          ))}
        </div>
      </div>
      <div>
        {preScreenDetails?.interview?.map((item, index) => (
          <QuestionAnswerCard
            key={item.questionId}
            questionId={item.questionId}
            questionNumber={index + 1}
          />
        ))}
      </div>
    </>
  );
};

const FeedbackText: React.FC<{
  evaluation: PreScreenDetails["evaluation"];
}> = ({ evaluation }) => {
  return (
    <div className="bg-white-50 rounded-lg">
      <div className="mb-4">
        <h3 className="mt-4 text-xl font-semibold">Overall Feedback</h3>
        <p className="text-gray-600">
          {evaluation?.preScreeningFeedback?.overall}
        </p>
      </div>
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-lg border">
          <h4 className="font-semibold">Strengths</h4>
          <ul className="text-gray-600 list-disc pl-5">
            {evaluation?.preScreeningFeedback?.positives?.map(
              (positive: string, idx: number) => (
                <li key={idx}>{positive}</li>
              )
            )}
          </ul>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h4 className="font-semibold">Weaknesses</h4>
          <ul className="text-gray-600 list-disc pl-5">
            {evaluation?.preScreeningFeedback?.negatives?.map(
              (negative: string, idx: number) => (
                <li key={idx}>{negative}</li>
              )
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export { FeedbackText };
export default IndividualCandidatePreScreen;
