import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import SideBar from "../../Shared/SideBar/SideBar";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import IndividualCandidatePreScreen, {
  FeedbackText,
} from "./IndividualCandidatePreScreen";
import TopBar from "../Dashboard/TopBar";
import IndividualCandidateCoding from "./CodingTab/IndividualCandidateCoding";
import { getCodingTabData } from "./API";
import { TEMP_HARDCODED_USER } from "@src/Shared/const";
import {
  PreScreenDetails,
  fetchPreScreenDetails,
} from "@src/client/api/b2bApi";
import CodingMetric from "./CodingTab/CodingMetric";
import { B2BRootState } from "@src/client/b2bStore";
import OverallSummary from "../Dashboard/OverallSummary";

const tabs = [
  { name: "Overall", value: "Overall" },
  { name: "Pre Screen", value: "Pre Screen" },
  { name: "Coding", value: "Coding" },
  { name: "Resume", value: "Resume" },
];

const comparisonTabs = [
  { name: "Overall", value: "Overall" },
  { name: "Pre Screen", value: "Pre Screen" },
  { name: "Coding", value: "Coding" },
  { name: "Resume", value: "Resume" },
];

enum TABS {
  RESUME = "Resume",
  CODING = "Coding",
}

const IndividualCandidateSummary = () => {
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

  const selectedJobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  );
  const job = useSelector((state: B2BRootState) =>
    state.job.jobDetails.find((jobSummary) => jobSummary.id === selectedJobId)
  );

  const currentCandidate = useSelector(
    (state: B2BRootState) =>
      state.candidateSummary.candidateSummaries.filter(
        (candidateSummary) =>
          candidateSummary.candidateDetails.candidateId === selectedCandidateId
      )[0]
  );

  const resumeScore =
    currentCandidate?.evaluationScores?.resumeScores.overall ?? 0;
  const preScreenScore =
    currentCandidate?.evaluationScores.preScreeningScores?.overall ?? 0;
  const codingScore =
    currentCandidate?.evaluationScores.codingScores?.overall ?? 0;

  const percentageValue =
    ((resumeScore + preScreenScore + codingScore) / 3) * 10;
  const [selectedIcon, setSelectedIcon] = useState(2);
  const [activeTab, setActiveTab] = useState("Overall");
  const [activeComparisonTab, setActiveComparisonTab] = useState("Overall");

  const [preScreenDetails, setPreScreenDetails] =
    useState<PreScreenDetails | null>(null);

  useEffect(() => {
    const getPreScreenDetails = async () => {
      try {
        const preScreenData = await fetchPreScreenDetails(
          selectedJobId,
          selectedCandidateId
        );
        setPreScreenDetails(preScreenData.result.preScreenDetails);
      } catch (error) {
        console.log("Erro fetching pre-screen details", error);
      }
    };
    getPreScreenDetails();
  }, []);

  const preScreenEvaluation = preScreenDetails
    ? preScreenDetails.evaluation
    : null;

  const ResumeMetricsMock = [
    {
      title: "Relevance to JD",
      idealScore: 7,
      score: candidate?.evaluationScores.resumeScores.relevanceToJD,
    },
    {
      title: "Education",
      idealScore: 7,
      score: candidate?.evaluationScores.resumeScores.education,
    },
    {
      title: "Work Experience",
      idealScore: 6,
      score: candidate?.evaluationScores.resumeScores.workExperience,
    },
    {
      title: "Certifications",
      idealScore: 7,
      score: candidate?.evaluationScores.resumeScores.certifications,
    },
  ];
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
      const codingTabAPIRes = await getCodingTabData(TEMP_HARDCODED_USER);
      if (codingTabAPIRes) {
        setCodingTabData(codingTabAPIRes);
      }
    })();
  }, []);

  let hire = "";
  if (percentageValue < 25) {
    hire = "No Hire";
  } else if (percentageValue > 25 && percentageValue < 50) {
    hire = "Weak Hire";
  } else if (percentageValue > 50 && percentageValue < 75) {
    hire = "Hire";
  } else if (percentageValue > 75) {
    hire = "Strong Hire";
  }

  const formatStatusDisplay = (status: string): string => {
    switch (status) {
      case "No Hire":
        return "No Hire";
      case "Weak Hire":
        return "Weak Hire";
      case "Hire":
        return "Hire";
      case "Strong Hire":
        return "Strong Hire";
      default:
        return status;
    }
  };

  const circularRating = (status: string): JSX.Element => {
    let textColor, circularRatingPathColor, circularRatingTextColor;
    switch (status) {
      case "No Hire":
        textColor = "text-red-600";
        circularRatingPathColor = "#dc2626";
        circularRatingTextColor = "#dc2626";
        break;
      case "Weak Hire":
        textColor = "text-orange-400";
        circularRatingPathColor = "#fb923c";
        circularRatingTextColor = "#fb923c";
        break;
      case "Hire":
        textColor = "text-green-400";
        circularRatingPathColor = "#4ade80";
        circularRatingTextColor = "#4ade80";
        break;
      case "Strong Hire":
        textColor = "text-green-600";
        circularRatingPathColor = "#16a34a";
        circularRatingTextColor = "#16a34a";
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

  return (
    <div className="min-h-screen bg-gray-100">
      <TopBar />
      <div className="flex">
        <SideBar
          selectedIcon={selectedIcon}
          setSelectedIcon={setSelectedIcon}
        />
        <div className="container mx-auto p-4 flex-1">
          <div className="flex space-x-4">
            <div className="h-1/3 flex flex-col justify-center p-6 bg-white-50 rounded-lg leading-[160%] w-[17em]">
              <img
                loading="lazy"
                src="/assets/canidatePfp.jpg"
                // srcSet="https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=100 100w, https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=200 200w, https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=400 400w, https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=800 800w, https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=1200 1200w, https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=1600 1600w, https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=2000 2000w, https://cdn.builder.io/api/v1/image/assets/TEMP/24b8e4127ff27a27ed6df2a0d2df67f52cca9a7058c601f561155379cf1222d0?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                className="self-center max-w-full aspect-square w-[100px]"
              />
              <div className="flex gap-2.5 self-center mt-6 text-xl font-bold leading-7 text-center text-gray-900">
                <div>{candidate?.candidateDetails.name}</div>
                <button>
                  <img
                    loading="lazy"
                    src="https://cdn.builder.io/api/v1/image/assets/TEMP/2dcb46bc0fb7c1d926251c182d204d6aaaf281f3ddf7d198f6384c3765a790a7?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                    className="shrink-0 my-auto w-4 aspect-square"
                  />
                </button>
              </div>
              <div className="mt-2.5 text-sm text-center text-slate-500">
                {job?.jobTitle}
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
                  {candidate?.candidateDetails.contact}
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
              <div className="flex gap-2.5 mt-4 text-sm font-semibold text-gray-900">
                <img
                  loading="lazy"
                  src="https://cdn.builder.io/api/v1/image/assets/TEMP/d32c266cd647d8faee11f1eb56b00694b8cc7c9b686213920d40ddf60c04050f?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                  className="shrink-0 self-start w-5 aspect-square"
                />
                <div className="flex-1">GMT -07:00</div>
              </div>
              <div className="shrink-0 mt-6 h-px bg-gray-100" />
              <div className="flex gap-2.5 mt-6 whitespace-nowrap">
                <div className="flex flex-col flex-1 justify-center">
                  <div className="text-xs text-slate-500">Department</div>
                  <div className="mt-1 text-sm font-semibold text-gray-900">
                    Payments
                  </div>
                </div>
                <button>
                  <img
                    loading="lazy"
                    src="https://cdn.builder.io/api/v1/image/assets/TEMP/11c441bf0f61b4a1132e0e986d6ba521ecba188d72dd7584c3b0e510c02d41da?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                    className="shrink-0 my-auto w-4 aspect-square"
                  />
                </button>
              </div>
              <div className="flex gap-2.5 mt-4">
                <div className="flex flex-col flex-1 justify-center">
                  <div className="text-xs text-slate-500">Office</div>
                  <div className="mt-1 text-sm font-semibold text-gray-900">
                    San Jose
                  </div>
                </div>
                <button>
                  <img
                    loading="lazy"
                    src="https://cdn.builder.io/api/v1/image/assets/TEMP/11c441bf0f61b4a1132e0e986d6ba521ecba188d72dd7584c3b0e510c02d41da?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                    className="shrink-0 my-auto w-4 aspect-square"
                  />
                </button>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 space-y-4">
              <div className="flex space-x-4">
                <div className="w-3/4 bg-white-50 p-4 rounded-lg">
                  <div className="flex space-x-8 mb-4">
                    {tabs.map((tab) => (
                      <div
                        key={tab.value}
                        className={`relative pb-1 cursor-pointer transition-colors duration-300 ${
                          activeTab === tab.value
                            ? "text-primary-700"
                            : "hover:text-primary-700"
                        }`}
                        onClick={() => {
                          setActiveTab(tab.value);
                          setActiveComparisonTab(tab.value);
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
                          <ul className="text-gray-600 list-disc pl-5">
                            {candidate?.evaluationFeedbacks.resumeFeedback.positives.map(
                              (positive: string, idx: number) => (
                                <li key={idx}>{positive}</li>
                              )
                            )}
                          </ul>
                        </div>
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold">Weaknesses</h4>
                          <ul className="text-gray-600 list-disc pl-5">
                            {candidate?.evaluationFeedbacks.resumeFeedback.negatives.map(
                              (negative: string, idx: number) => (
                                <li key={idx}>{negative}</li>
                              )
                            )}
                          </ul>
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
                        <h4 className="font-semibold mt-2">
                          Resume Feedback:{" "}
                        </h4>
                        <p className="text-gray-600">
                          {
                            candidate?.evaluationFeedbacks.resumeFeedback
                              .overall
                          }
                        </p>
                        <h4 className="font-semibold mt-2">
                          Pre Screen Feedback:{" "}
                        </h4>
                        <p className="text-gray-600">
                          {
                            candidate?.evaluationFeedbacks.preScreeningFeedback
                              .overall
                          }
                        </p>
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
                    </div>
                  )}
                </div>

                {/* Overall Comparison */}
                <div className="flex flex-col pt-3.5 bg-white-50 rounded-lg max-w-[375px]">
                  <div className="flex flex-col px-4 pb-6 w-full">
                    <div className="text-lg font-semibold leading-7 text-gray-900">
                      Overall Comparison
                    </div>
                    <div className="flex gap-0 mt-4 text-sm font-semibold leading-5 rounded-lg border border-gray-300 border-solid text-slate-700">
                      {comparisonTabs.map((tab) => (
                        <button
                          key={tab.value}
                          className={`justify-center px-4 py-2.5 whitespace-nowrap bg-white ${
                            activeComparisonTab === tab.value
                              ? "text-primary-700 bg-primary-700 bg-opacity-10"
                              : "border-r border-gray-300 border-solid"
                          } ${
                            tab.value === "Resume" ? "flex-1 rounded-r-lg" : ""
                          }`}
                          onClick={() => setActiveComparisonTab(tab.value)}
                        >
                          {tab.name}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2 py-0.5 mt-6">
                      <div className="text-xs leading-5 text-right text-slate-700">
                        10
                      </div>
                      <div className="flex flex-col flex-1 justify-center my-auto">
                        <div className="shrink-0 h-px bg-gray-100 border border-gray-100 border-solid" />
                      </div>
                    </div>
                    <img
                      loading="lazy"
                      srcSet="https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=100 100w, https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=200 200w, https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=400 400w, https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=800 800w, https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=1200 1200w, https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=1600 1600w, https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&width=2000 2000w, https://cdn.builder.io/api/v1/image/assets/TEMP/e59460449ea695640691ffd568d82507d0835a4426ef523d37ee9af0f3ec5b73?apiKey=e5a6ffabf7484e4f9d9e5457ba2948eb&"
                      className="z-10 w-full rounded-xl aspect-[2.17]"
                    />
                  </div>
                </div>
              </div>

              {/* Resume Metric Section */}
              {activeTab === TABS.RESUME && (
                <>
                  <div>
                    <div className="bg-white-50 p-4 rounded-lg grid grid-cols-3 gap-3">
                      {ResumeMetricsMock.map((metric) => (
                        <CodingMetric
                          title={metric.title}
                          idealScore={metric.idealScore}
                          score={metric.score}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="bg-white-50 p-4 rounded-lg">
                      <h3 className="text-xl font-semibold mb-4">
                        Resume Metric
                      </h3>
                      <div className="grid grid-cols-2 gap-4 text-gray-600">
                        <div className="font-semibold text-gray-500">
                          Work Experience
                        </div>
                        <div>
                          10+ years experience in Data Engineering, Software
                          Engineering and Android Development
                        </div>
                        <div className="font-semibold text-gray-500">
                          Education
                        </div>
                        <div>BS/MS in Computer Science</div>
                        <div className="font-semibold text-gray-500">
                          Skills
                        </div>
                        <div>
                          Java, Kotlin, Object-Oriented Programming (OOP),
                          Analytical Skills, Systrace, Espresso, Roboelectric,
                          JUnit, Dagger, Rx Java, AB testing, MVVM, Sql Lite,
                          etc
                        </div>
                        <div className="font-semibold text-gray-500">
                          Strengths
                        </div>
                        <div>Building mobile platforms, Data Engineering</div>
                      </div>
                    </div>

                    {/* Resume Scores Section */}

                    {/* Resume Viewer Section */}
                    <div className="bg-white-50 p-4 rounded-lg mt-5">
                      <h3 className="text-xl font-semibold mb-4">Resume </h3>
                    </div>
                  </div>
                </>
              )}
              {activeTab === TABS.CODING && (
                <IndividualCandidateCoding CodingTabData={codingTabData} />
              )}
              {activeTab === "Pre Screen" && (
                <IndividualCandidatePreScreen
                  jobId={selectedJobId}
                  candidateId={selectedCandidateId}
                  activeTab={"Pre Screen"}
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
