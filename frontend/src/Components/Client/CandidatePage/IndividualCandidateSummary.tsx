import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import IndividualCandidatePreScreen, {
  FeedbackText,
} from "./../CandidatePage/IndividualCandidatePreScreen";
import { B2BRootState } from "../b2bStore";
import IndividualCandidateCoding from "./CodingTab/IndividualCandidateCoding";
import OverallSummary from "../Dashboard/OverallSummary";
import {
  PreScreenDetails,
  fetchPreScreenDetails,
  getCodingTabData,
  fetchCandidateSummary,
} from "../api/API";
import {
  setCandidateSummaries,
  setSelectedCandidateId,
} from "../Store/candidateSummarySlice";

import { useTabPermissions } from "../Dashboard/WhiteList/Permission";
import IndividualResumeTab from "./ResumeTab/IndividualResumeTab";
import { setJobId } from "../Store/jobSlice";
import { getQueryParameter } from "@src/Shared/Utils";
import Spinner from "@src/Shared/Spinner/Spinner";

const tabs = [
  { name: "Overall", value: "Overall" },
  { name: "Pre Screen", value: "Pre Screen" },
  { name: "Coding", value: "Coding" },
  { name: "Resume", value: "Resume" },
];

enum TABS {
  RESUME = "Resume",
  CODING = "Coding",
}

enum INTERVIEW_TYPES {
  CODING = "CODING",
  PRE_SCREENING = "PRE_SCREENING",
}

export interface CodingTabDataType {
  code: string;
  conversation: {
    value: string;
    time: string;
    role: string;
  }[];
}

const IndividualCandidateSummary = () => {
  const {
    canViewResumeIndividualPage,
    canViewPrescreenIndividualPage,
    canViewCodingIndividualPage,
    canViewOverall,
  } = useTabPermissions();

  const selectedCandidateId = getQueryParameter("candidateId");
  const selectedJobId = getQueryParameter("jobId");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const job = useSelector((state: B2BRootState) =>
    state.job.jobDetails.find(
      (jobSummary) => jobSummary.jobId === selectedJobId
    )
  );

  const refreshScores = async () => {
    try {
      if (selectedJobId) {
        setLoading(true);
        const summaries = await fetchCandidateSummary(selectedJobId);
        dispatch(setCandidateSummaries(summaries));
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.error("Error fetching scores:", error);
    }
  };

  useEffect(() => {
    refreshScores();
    if (selectedJobId) {
      dispatch(setJobId(selectedJobId));
    }
    if (selectedCandidateId) {
      dispatch(setSelectedCandidateId(selectedCandidateId));
    }
  }, []);

  const candidate = useSelector((state: B2BRootState) =>
    state.candidateSummary.candidateSummaries.find(
      (candidateSummary) =>
        candidateSummary.candidateDetails.candidateId === selectedCandidateId
    )
  );

  const resumeScore = candidate?.evaluationScores?.resumeScores.overall ?? 0;
  const preScreenScore =
    candidate?.evaluationScores.preScreeningScores?.overall ?? 0;
  const codingScore = candidate?.evaluationScores.codingScores?.overall ?? 0;

  const scores = [resumeScore, preScreenScore, codingScore].filter(
    (score) => score > 0
  );
  const averageScore =
    scores.length > 0
      ? scores.reduce((sum, score) => sum + score, 0) / scores.length
      : 0;
  const roundedScore = parseFloat((averageScore * 10).toFixed(1));
  let percentageValue = roundedScore;
  const resumeOverallScore = parseFloat((resumeScore * 10).toFixed(1));
  const codingOverallScore = parseFloat((codingScore * 10).toFixed(1));
  const preScreenOverallScore = parseFloat((preScreenScore * 10).toFixed(1));

  const initialTab = canViewOverall ? "Overall" : "Resume";
  const [activeTab, setActiveTab] = useState(initialTab);

  if (activeTab === "Resume") {
    percentageValue = resumeOverallScore;
  } else if (activeTab === "Pre Screen") {
    percentageValue = preScreenOverallScore;
  } else if (activeTab === "Coding") {
    percentageValue = codingOverallScore;
  } else {
    percentageValue = roundedScore;
  }

  const filteredTabs = tabs.filter((tab) => {
    if (tab.value === "Overall") return canViewOverall;
    if (tab.value === "Pre Screen") return canViewPrescreenIndividualPage;
    if (tab.value === "Coding") return canViewCodingIndividualPage;
    if (tab.value === "Resume") return canViewResumeIndividualPage;
    return false;
  });

  const [preScreenDetails, setPreScreenDetails] =
    useState<PreScreenDetails | null>(null);

  useEffect(() => {
    const getPreScreenDetails = async () => {
      try {
        if (selectedJobId && selectedCandidateId) {
          setLoading(true);
          const preScreenData = await fetchPreScreenDetails(
            selectedJobId,
            selectedCandidateId
          );
          setPreScreenDetails(preScreenData.result.preScreenDetails);
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
        console.log("Erro fetching pre-screen details", error);
      }
    };
    getPreScreenDetails();
  }, [selectedJobId, selectedCandidateId]);

  const preScreenEvaluation = preScreenDetails
    ? preScreenDetails.evaluation
    : null;

  const [codingTabData, setCodingTabData] = useState({
    code: "",
    conversation: [
      {
        value: "",
        time: "",
        role: "user",
      },
    ],
  });

  useEffect(() => {
    (async () => {
      if (selectedCandidateId) {
        setLoading(true);
        const codingTabAPIRes = await getCodingTabData(selectedCandidateId);
        setLoading(false);
        if (codingTabAPIRes) {
          setCodingTabData(codingTabAPIRes);
        }
      }
    })();
  }, [selectedCandidateId]);

  let hire = "";
  if (percentageValue <= 39) {
    hire = "Low";
  } else if (percentageValue > 39 && percentageValue < 70) {
    hire = "Average";
  } else if (percentageValue >= 70) {
    hire = "High";
  }

  const formatStatusDisplay = (status: string): string => {
    switch (status) {
      case "Low":
        return "Low";
      case "Average":
        return "Average";
      case "High":
        return "High";
      default:
        return status;
    }
  };

  const circularRating = (status: string): JSX.Element => {
    let textColor, circularRatingPathColor, circularRatingTextColor;
    switch (status) {
      case "Low":
        textColor = "text-red-600";
        circularRatingPathColor = "#dc2626";
        circularRatingTextColor = "#dc2626";
        break;
      case "Average":
        textColor = "text-gray-800";
        circularRatingPathColor = "#9CA3AF";
        circularRatingTextColor = "#6B7280";
        break;
      case "High":
        textColor = "text-green-400";
        circularRatingPathColor = "#4ade80";
        circularRatingTextColor = "#4ade80";
        break;
      default:
        textColor = "text-gray-500";
        circularRatingPathColor = "gray";
        circularRatingTextColor = "gray";
        break;
    }
    return (
      <>
        <div className="flex justify-center my-4 font-bold text-center">
          <div style={{ width: 100, height: 100 }}>
            <CircularProgressbar
              value={percentageValue} // replace with your actual value
              text={` ${percentageValue}% `} // replace with your actual value
              styles={buildStyles({
                pathColor: circularRatingPathColor,
                textColor: circularRatingTextColor,
                trailColor: "#d6d6d6",
                textSize: "25px",
              })}
            />
          </div>
        </div>
        <div className="font-bold text-center text-xl">
          <span className={`${textColor}`}>{formatStatusDisplay(status)}</span>
        </div>
      </>
    );
  };

  if (loading) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
        <Spinner height={28} width={28} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex">
        <div className="container mx-auto p-4 flex-1">
          <div className="flex space-x-4">
            <div className="h-1/3 flex flex-col justify-center p-6 bg-white-50 rounded-lg leading-[160%] w-[17em]">
              <img
                loading="lazy"
                src="/assets/canidatePfp.jpg"
                className="self-center max-w-full aspect-square w-[100px]"
              />
              <div className="flex gap-2.5 self-center mt-6 text-xl font-bold leading-7 text-center text-gray-900">
                <div>{candidate?.candidateDetails.name}</div>
              </div>
              <div className="mt-2.5 text-sm text-center text-slate-500">
                {job?.title}
              </div>

              {/* Circular Rating Component */}
              <div>{circularRating(hire)}</div>

              <div className="flex gap-2.5 mt-6 text- font-semibold text-gray-900 whitespace-nowrap">
                <img
                  loading="lazy"
                  src="https://cdn.builder.io/api/v1/image/assets/TEMP/c93ce699d5723e994761801e43c07c60f4d2e523f098e3a2708e696f4793b7af?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                  className="shrink-0 self-start w-5 aspect-square"
                />
                <div className="flex-1">
                  {candidate?.candidateDetails.email}
                </div>
              </div>
              <div className="flex gap-2.5 mt-4 text-sm font-semibold text-gray-900 whitespace-nowrap">
                <img
                  loading="lazy"
                  src="https://cdn.builder.io/api/v1/image/assets/TEMP/0db57233c848b54081873b07a594a8082b94c914381d11110124f6880eb3b8a2?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                  className="shrink-0 self-start w-5 aspect-square"
                />
                <div className="flex-1">
                  {candidate?.candidateDetails.contact}
                </div>
              </div>
              <div className="shrink-0 mt-6 h-px bg-gray-100" />
            </div>

            {/* Main Content */}
            <div className="flex-1 space-y-4">
              <div className="flex space-x-4">
                <div className="w-full bg-white-50 p-4 rounded-lg">
                  <div className="flex space-x-8 mb-4">
                    {filteredTabs.map((tab) => (
                      <div
                        key={tab.value}
                        className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
                          activeTab === tab.value
                            ? "text-primary-700"
                            : "hover:text-primary-700"
                        }`}
                        onClick={() => {
                          setActiveTab(tab.value);
                        }}
                      >
                        <span>{tab.name}</span>
                        {activeTab === tab.value && (
                          <span className="absolute -left-1.5 right-2 mx-auto -bottom-1 h-0.5 w-[125%] bg-primary-700 "></span>
                        )}
                      </div>
                    ))}
                  </div>

                  {activeTab === "Resume" && (
                    <div className="bg-white-50 rounded-lg">
                      <div className="mb-4">
                        <h3 className="mt-4 text-xl font-semibold">
                          Overall Feedback
                        </h3>
                        <p className="text-gray-600">
                          {
                            candidate?.evaluationFeedbacks.resumeFeedback
                              .overall
                          }
                        </p>
                      </div>
                      <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold">Strengths</h4>
                          {candidate?.evaluationFeedbacks.resumeFeedback
                            .positives &&
                          candidate.evaluationFeedbacks.resumeFeedback.positives
                            .length > 0 ? (
                            <ul className="text-gray-600 list-disc pl-5">
                              {candidate.evaluationFeedbacks.resumeFeedback.positives.map(
                                (negative: string, idx: number) => (
                                  <li key={idx}>{negative}</li>
                                )
                              )}
                            </ul>
                          ) : (
                            <p className="text-gray-600 italic">
                              Evaluation not available
                            </p>
                          )}
                        </div>
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold">Weaknesses</h4>
                          {candidate?.evaluationFeedbacks.resumeFeedback
                            .negatives &&
                          candidate.evaluationFeedbacks.resumeFeedback.negatives
                            .length > 0 ? (
                            <ul className="text-gray-600 list-disc pl-5">
                              {candidate.evaluationFeedbacks.resumeFeedback.negatives.map(
                                (negative: string, idx: number) => (
                                  <li key={idx}>{negative}</li>
                                )
                              )}
                            </ul>
                          ) : (
                            <p className="text-gray-600 italic">
                              Evaluation not available
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "Pre Screen" && preScreenEvaluation && (
                    <FeedbackText evaluation={preScreenEvaluation} />
                  )}
                  {activeTab === "Coding" && (
                    <div className="bg-white-50 rounded-lg">
                      <div className="mb-4">
                        <h3 className="mt-4 text-xl font-semibold">
                          Overall Feedback
                        </h3>
                        <p className="text-gray-600">
                          {
                            candidate?.evaluationFeedbacks.codingFeedback
                              .overall
                          }
                        </p>
                      </div>
                      <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold">Strengths</h4>
                          <ul className="text-gray-600 list-disc pl-5">
                            {candidate?.evaluationFeedbacks.codingFeedback.positives.map(
                              (positive: string, idx: number) => (
                                <li key={idx}>{positive}</li>
                              )
                            )}
                          </ul>
                        </div>
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold">Weaknesses</h4>
                          <ul className="text-gray-600 list-disc pl-5">
                            {candidate?.evaluationFeedbacks.codingFeedback.negatives.map(
                              (negative: string, idx: number) => (
                                <li key={idx}>{negative}</li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  {activeTab === "Overall" && (
                    <div className="bg-white-50 rounded-lg">
                      <div className="mb-4">
                        <h3 className="mt-4 text-xl font-semibold">
                          Overall Feedback
                        </h3>
                        {candidate?.evaluationScores.resumeScores.overall && (
                          <div>
                            <h4 className="font-semibold mt-2">
                              Resume Feedback:{" "}
                            </h4>
                            <p className="text-gray-600">
                              {
                                candidate?.evaluationFeedbacks.resumeFeedback
                                  .overall
                              }
                            </p>
                          </div>
                        )}
                        {candidate?.evaluationScores.preScreeningScores
                          ?.overall && (
                          <div>
                            <h4 className="font-semibold mt-2">
                              Pre Screen Feedback:{" "}
                            </h4>
                            <p className="text-gray-600">
                              {
                                candidate?.evaluationFeedbacks
                                  .preScreeningFeedback.overall
                              }
                            </p>
                          </div>
                        )}
                        {candidate?.evaluationScores.codingScores?.overall && (
                          <div>
                            <h4 className="font-semibold mt-2">
                              Coding Feedback:{" "}
                            </h4>
                            <p className="text-gray-600">
                              {
                                candidate?.evaluationFeedbacks.codingFeedback
                                  .overall
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {activeTab === TABS.RESUME && <IndividualResumeTab />}

              {activeTab === TABS.CODING && (
                <IndividualCandidateCoding
                  CodingTabData={codingTabData}
                  jobId={selectedJobId}
                  candidateId={selectedCandidateId}
                  interviewType={INTERVIEW_TYPES.CODING}
                />
              )}

              {activeTab === "Pre Screen" &&
                selectedJobId &&
                selectedCandidateId && (
                  <IndividualCandidatePreScreen
                    jobId={selectedJobId}
                    candidateId={selectedCandidateId}
                    interviewType={INTERVIEW_TYPES.PRE_SCREENING}
                  />
                )}
              {activeTab === "Overall" && <OverallSummary />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndividualCandidateSummary;
