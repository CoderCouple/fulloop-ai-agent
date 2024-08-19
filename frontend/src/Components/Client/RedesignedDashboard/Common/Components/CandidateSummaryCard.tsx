import React, { useState } from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import ExpandedCandidateSummary from "./ExpandedCandidateSummary";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import { useNavigate } from "react-router-dom";
import {
  getCandidateStatus,
  getScoresColorClass,
  getStatusStyles,
  shouldDisplayCandidate,
} from "@src/Components/Client/Common/Utils";
import ScoreListCard from "@src/Components/Client/Common/ScoreCard/ScoreListCard";
import {
  CANDIDATE_SUMMARY_NOT_AVAILABLE,
  MAX_TOTAL_SCORE,
} from "@src/Components/Client/Common/const";
import CompanyBadgesList from "./CompanyBadgesList";
import { CandidateSummary } from "@src/Components/Client/Store/candidateSummarySlice";
import { CandidateApplicationTabs } from "@src/Components/Client/Common/Enums";
import ChangeCandidateStatusEllipsisButton from "./ChangeCandidateStatusEllipsisButton";
import { PATHS } from "@src/Shared/const";
import { tailwindColorToHex } from "@src/Shared/Utils";

interface CandidateSummaryCardProps {
  candidateSummary: CandidateSummary;
  TotalScore: number | null;
  activeTab: string;
  jobId?: string;
}

const CandidateSummaryCard: React.FC<CandidateSummaryCardProps> = ({
  candidateSummary,
  TotalScore,
  activeTab,
  jobId,
}) => {
  const [expandedCards, setExpandedCards] = useState<{
    [key: string]: boolean;
  }>({});

  const { textColor } = getScoresColorClass(TotalScore ?? 0);
  const textColorHex = tailwindColorToHex[textColor] || "#000000";

  const toggleExpand = (candidateId: string) => {
    setExpandedCards((prevExpandedCards) => ({
      ...prevExpandedCards,
      [candidateId]: !prevExpandedCards[candidateId],
    }));
  };

  const OverallScoresList = {
    Resume: {
      score: candidateSummary.evaluationScores.resumeScores.overall ?? 0,
      feedback: candidateSummary.evaluationFeedbacks.resumeFeedback.overall,
    },
    PreScreen: {
      score: candidateSummary.evaluationScores.preScreeningScores?.overall ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.preScreeningFeedback.overall,
    },
    Coding: {
      score: candidateSummary.evaluationScores.codingScores?.overall ?? 0,
      feedback: candidateSummary.evaluationFeedbacks.codingFeedback.overall,
    },
  };

  const ResumeTabScoresList = {
    "Relevance to JD": {
      score: candidateSummary.evaluationScores.resumeScores?.relevanceToJD ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.resumeFeedback.relevanceToJD,
    },
    Education: {
      score: candidateSummary.evaluationScores.resumeScores?.education ?? 0,
      feedback: candidateSummary.evaluationFeedbacks.resumeFeedback.education,
    },
    Certification: {
      score:
        candidateSummary.evaluationScores.resumeScores?.certifications ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.resumeFeedback.certifications,
    },
    "Work Experience": {
      score:
        candidateSummary.evaluationScores.resumeScores?.workExperience ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.resumeFeedback.workExperience,
    },
  };

  const PreScreenTabScoresList = {
    "Subject Matter Expertise": {
      score:
        candidateSummary.evaluationScores.preScreeningScores
          ?.subjectMatterExpertise ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.preScreeningFeedback
          .subjectMatterExpertise,
    },
    "Primary Skill": {
      score:
        candidateSummary.evaluationScores.preScreeningScores
          ?.primarySkillLevel ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.preScreeningFeedback
          .primarySkillLevel,
    },
    "Resume Authenticity": {
      score:
        candidateSummary.evaluationScores.preScreeningScores
          ?.resumeAuthenticity ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.preScreeningFeedback
          .resumeAuthenticity,
    },
    Communication: {
      score:
        candidateSummary.evaluationScores.preScreeningScores?.communication ??
        0,
      feedback:
        candidateSummary.evaluationFeedbacks.preScreeningFeedback.communication,
    },
    Concept: {
      score:
        candidateSummary.evaluationScores.preScreeningScores?.conceptClarity ??
        0,
      feedback:
        candidateSummary.evaluationFeedbacks.preScreeningFeedback
          .conceptClarity,
    },
  };

  const CodingTabScoresList = {
    "Problem Solving": {
      score:
        candidateSummary.evaluationScores.codingScores?.problemSolving ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.codingFeedback.problemSolving,
    },
    Coding: {
      score: candidateSummary.evaluationScores.codingScores?.coding ?? 0,
      feedback: candidateSummary.evaluationFeedbacks.codingFeedback.coding,
    },
    Debugging: {
      score: candidateSummary.evaluationScores.codingScores?.debugging ?? 0,
      feedback: candidateSummary.evaluationFeedbacks.codingFeedback.debugging,
    },
    Optimization: {
      score: candidateSummary.evaluationScores.codingScores?.optimization ?? 0,
      feedback:
        candidateSummary.evaluationFeedbacks.codingFeedback.optimization,
    },
  };

  const statusStyles = getStatusStyles(
    getCandidateStatus(candidateSummary.candidateDetails.status)
  );

  const navigate = useNavigate();

  const navigateToIndividualCadidateSummary = (candidateId: string) => {
    if (activeTab == CandidateApplicationTabs.RESUME) {
      navigate(
        `${PATHS.INDIVIDUAL_CANDIDATE_PAGE}/?activeTab=${CandidateApplicationTabs.RESUME}&jobId=${jobId}&candidateId=${candidateId}`
      );
    } else if (activeTab == CandidateApplicationTabs.PRESCREENING) {
      navigate(
        `${PATHS.INDIVIDUAL_CANDIDATE_PAGE}/?activeTab=${CandidateApplicationTabs.PRESCREENING}&jobId=${jobId}&candidateId=${candidateId}`
      );
    } else if (activeTab == CandidateApplicationTabs.REJECTED) {
      navigate(
        `${PATHS.INDIVIDUAL_CANDIDATE_PAGE}/?activeTab=${CandidateApplicationTabs.REJECTED}&jobId=${jobId}&candidateId=${candidateId}`
      );
    } else if (activeTab == CandidateApplicationTabs.SHORTLISTED) {
      navigate(
        `${PATHS.INDIVIDUAL_CANDIDATE_PAGE}/?activeTab=${CandidateApplicationTabs.SHORTLISTED}&jobId=${jobId}&candidateId=${candidateId}`
      );
    } else {
      navigate(
        `${PATHS.INDIVIDUAL_CANDIDATE_PAGE}/?activeTab=${CandidateApplicationTabs.OVERALL}&jobId=${jobId}&candidateId=${candidateId}`
      );
    }
  };

  const getCandidateOverallSummary = (): string => {
    switch (activeTab) {
      case CandidateApplicationTabs.RESUME:
        return (
          candidateSummary.evaluationFeedbacks.resumeFeedback.overall ||
          CANDIDATE_SUMMARY_NOT_AVAILABLE
        );
      case CandidateApplicationTabs.PRESCREENING:
        return (
          candidateSummary.evaluationFeedbacks.preScreeningFeedback.overall ||
          CANDIDATE_SUMMARY_NOT_AVAILABLE
        );
      case CandidateApplicationTabs.CODING:
        return (
          candidateSummary.evaluationFeedbacks.codingFeedback.overall ||
          CANDIDATE_SUMMARY_NOT_AVAILABLE
        );
      case CandidateApplicationTabs.OVERALL:
        return (
          candidateSummary.evaluationFeedbacks.overallFeedback ||
          CANDIDATE_SUMMARY_NOT_AVAILABLE
        );
      case CandidateApplicationTabs.SHORTLISTED:
        return (
          candidateSummary.evaluationFeedbacks.overallFeedback ||
          CANDIDATE_SUMMARY_NOT_AVAILABLE
        );
      case CandidateApplicationTabs.REJECTED:
        return (
          candidateSummary.evaluationFeedbacks.overallFeedback ||
          CANDIDATE_SUMMARY_NOT_AVAILABLE
        );
      default:
        return CANDIDATE_SUMMARY_NOT_AVAILABLE;
    }
  };

  const status = getCandidateStatus(candidateSummary.candidateDetails.status);

  const shouldRender =
    shouldDisplayCandidate(activeTab, status) && candidateSummary.isVisible;

  if (!shouldRender) {
    return null;
  }

  return (
    <div className="bg-white shadow-lg rounded-lg p-4 space-y-4 w-full border mb-4">
      <div className="flex justify-between items-center">
        <div className="flex">
          <input
            type="checkbox"
            className="w-3 h-3 border-2 border-gray-400 rounded-md cursor-pointer mt-3 mr-4"
          />
          <div className="flex flex-col ml-4 gap-4">
            <div className="flex gap-6 items-center">
              <div
                onClick={() =>
                  navigateToIndividualCadidateSummary(
                    candidateSummary.candidateDetails.candidateId
                  )
                }
                className="text-xl font-semibold cursor-pointer"
              >
                {candidateSummary.candidateDetails.name}
              </div>
              <div className="flex gap-4">
                <div className="flex flex-wrap gap-4">
                  {candidateSummary.candidateDetails.resumeDetails
                    ?.workExperience &&
                    candidateSummary.candidateDetails.resumeDetails
                      .workExperience.length > 0 && (
                      <CompanyBadgesList
                        companiesName={
                          candidateSummary.candidateDetails.resumeDetails
                            .workExperience
                        }
                      />
                    )}
                </div>
                {candidateSummary.candidateDetails.resumeDetails
                  ?.yearsOfWorkExperience !== null &&
                  candidateSummary.candidateDetails.resumeDetails
                    ?.yearsOfWorkExperience !== undefined && (
                    <div className="flex gap-1 items-center">
                      <span className="text-gray-500">Total Exp: </span>
                      <span className="text-black-900 font-bold">
                        {
                          candidateSummary.candidateDetails.resumeDetails
                            ?.yearsOfWorkExperience
                        }
                      </span>
                      <span className="text-sm">years</span>
                    </div>
                  )}
              </div>
            </div>
            <div className="mt-2">
              {activeTab &&
                (activeTab == CandidateApplicationTabs.OVERALL ||
                  activeTab == CandidateApplicationTabs.SHORTLISTED ||
                  activeTab == CandidateApplicationTabs.REJECTED) && (
                  <ScoreListCard scores={OverallScoresList}></ScoreListCard>
                )}
              {activeTab && activeTab == CandidateApplicationTabs.RESUME && (
                <ScoreListCard scores={ResumeTabScoresList}></ScoreListCard>
              )}
              {activeTab &&
                activeTab == CandidateApplicationTabs.PRESCREENING && (
                  <ScoreListCard
                    scores={PreScreenTabScoresList}
                  ></ScoreListCard>
                )}
              {activeTab && activeTab == CandidateApplicationTabs.CODING && (
                <ScoreListCard scores={CodingTabScoresList}></ScoreListCard>
              )}
            </div>
          </div>
        </div>

        <div className="relative">
          {/* Top right icons */}
          <div className="absolute top-0 right-0 flex flex-col items-end gap-4">
            <div>
              <ChangeCandidateStatusEllipsisButton
                jobId={jobId}
                candidateId={candidateSummary.candidateDetails.candidateId}
                currentStatus={getCandidateStatus(
                  candidateSummary.candidateDetails.status
                )}
              />
            </div>
            <div
              onClick={() =>
                navigateToIndividualCadidateSummary(
                  candidateSummary.candidateDetails.candidateId
                )
              }
            >
              <EyeIcon className="w-5 h-5 text-gray-500 cursor-pointer" />
            </div>
            <div
              onClick={() =>
                toggleExpand(candidateSummary.candidateDetails.candidateId)
              }
            >
              {expandedCards[candidateSummary.candidateDetails.candidateId] ? (
                <ChevronUpIcon className="-mr-0.5 w-6 h-6 text-gray-500 cursor-pointer" />
              ) : (
                <ChevronDownIcon className="-mr-0.5 w-6 h-6 text-gray-500 cursor-pointer" />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between font-poppins font-semibold">
            <div
              className={`px-4 py-1 rounded-full -mt-20 text-xs font-bold ${statusStyles.bgColor} ${statusStyles.textColor}`}
            >
              {statusStyles.label}
            </div>

            <div className="flex items-center justify-center mr-10 min-h-[100px]">
              {TotalScore !== null ? (
                <div style={{ width: 100, height: 100, marginLeft: 10 }}>
                  <CircularProgressbar
                    value={TotalScore * 10}
                    text={`${TotalScore}`}
                    styles={buildStyles({
                      pathColor: "#473BCE",
                      textColor: textColorHex,
                      trailColor: "#d6d6d6",
                      textSize: "24px",
                    })}
                  />
                  <div
                    style={{
                      position: "relative",
                      top: "-56px",
                      right: `${-9 - TotalScore.toString().length * 5}px`,
                      textAlign: "center",
                      fontSize: "12px",
                      color: "#1D2939",
                    }}
                  >
                    /{MAX_TOTAL_SCORE}
                  </div>
                </div>
              ) : (
                <div style={{ width: 100, height: 100, marginLeft: 10 }}></div>
              )}
            </div>
          </div>
        </div>
      </div>
      {expandedCards[candidateSummary.candidateDetails.candidateId] && (
        <ExpandedCandidateSummary
          overallSummary={getCandidateOverallSummary()}
        />
      )}
    </div>
  );
};

export default CandidateSummaryCard;
