import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { B2BRootState } from "../b2bStore";
import { fetchPreScreenDetails, PreScreenDetails } from "../api/API";
import { setPreScreenDetails } from "../Store/PreScreenDetailSlice";
import CodingMetric from "./CodingTab/CodingMetric";

const IndividualCandidatePreScreen: React.FC<{
  jobId: string;
  candidateId: string;
  activeTab: string;
}> = ({ jobId, candidateId, activeTab }) => {
  const dispatch = useDispatch();

  // Fetch the pre-screening details from the Redux store
  const preScreenDetails = useSelector(
    (state: B2BRootState) => state.preScreenDetail.preScreenDetails
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const getData = async () => {
      try {
        const data = await fetchPreScreenDetails(jobId, candidateId);
        dispatch(setPreScreenDetails(data.result.preScreenDetails));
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
  }, [jobId, candidateId, dispatch]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!preScreenDetails) return null;

  const PreScreenMetricsMock = [
    {
      title: "Communication",
      idealScore: 7,
      score: preScreenDetails?.evaluation?.preScreeningScores?.communication,
    },
    {
      title: "Concept Clarity",
      idealScore: 7,
      score: preScreenDetails?.evaluation?.preScreeningScores?.conceptClarity,
    },
    {
      title: "Overall",
      idealScore: 7,
      score: preScreenDetails?.evaluation?.preScreeningScores?.overall,
    },
    {
      title: "Primary Skill Level",
      idealScore: 7,
      score:
        preScreenDetails?.evaluation?.preScreeningScores?.primarySkillLevel,
    },
    {
      title: "Resume Authenticity",
      idealScore: 7,
      score:
        preScreenDetails?.evaluation?.preScreeningScores?.resumeAuthenticity,
    },
    {
      title: "Subject Matter Expertise",
      idealScore: 7,
      score:
        preScreenDetails?.evaluation?.preScreeningScores
          ?.subjectMatterExpertise,
    },
  ];

  return (
    <>
      <div>
        <div className="bg-white-50 p-4 rounded-lg grid grid-cols-3 gap-3">
          {PreScreenMetricsMock.map((metric) => (
            <CodingMetric
              key={metric.title}
              title={metric.title}
              idealScore={metric.idealScore}
              score={metric.score ?? null}
              feedback={metric.title}
            />
          ))}
        </div>
      </div>
      <div>
        {preScreenDetails?.interview?.map((item, index) => (
          <div key={index} className="bg-white-50 rounded-lg p-4 mb-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h2 className="text-lg font-semibold">
                  {`Question ${index + 1}: `}
                  <span className="font-normal text-gray-700">
                    {item.question}
                  </span>
                </h2>
                <p className="mt-6">
                  <span className="font-bold">Answer:</span> {item.answer}
                </p>
              </div>
              <div className="flex items-center mr-1 ml-10 space-x-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {preScreenDetails?.evaluation?.preScreeningScores?.overall}%
                  </div>
                  <div className="text-sm text-gray-600">Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">5%</div>
                  <div className="text-sm text-gray-600">Weightage</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">01</div>
                  <div className="text-sm text-gray-600">Weight</div>
                </div>
              </div>
            </div>
          </div>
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
