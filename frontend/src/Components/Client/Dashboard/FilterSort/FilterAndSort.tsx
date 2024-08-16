import { B2BAppDispatch } from "../../b2bStore";
import {
  CandidateSummary,
  // setCandidateOrder,
  setCandidateVisibility,
} from "../../Store/candidateSummarySlice";
import { CodingScores } from "../CodingTab";
import { PreScreeningScores } from "../const";
import { ResumeScores } from "../ResumeTab";

type ScoreType =
  | keyof ResumeScores
  | "yearsOfExperience"
  | "overallScore"
  | "resumeOverall"
  | "preScreenOverall"
  | "codingOverall"
  | keyof PreScreeningScores
  | keyof CodingScores;

export const filterAndSortCandidates = (
  dispatch: B2BAppDispatch,
  candidates: CandidateSummary[],
  scoreType: ScoreType,
  condition: string,
  conditionValue: string,
  conditionValue2: string,
  sortOrder: string
) => {
  let filteredCandidates = candidates.filter((candidate) => {
    const score = getScore(candidate, scoreType);
    return candidate.candidateDetails.name && score !== null;
  });
  // Apply filtering
  if (condition !== "No Condition") {
    filteredCandidates = filteredCandidates.filter((candidate) => {
      const score = getScore(candidate, scoreType);
      if (score !== null && score != undefined) {
        switch (condition) {
          case "==":
            return score === parseFloat(conditionValue);
          case "!=":
            return score !== parseFloat(conditionValue);
          case ">":
            return score > parseFloat(conditionValue);
          case ">=":
            return score >= parseFloat(conditionValue);
          case "<":
            return score < parseFloat(conditionValue);
          case "<=":
            return score <= parseFloat(conditionValue);
          case "between":
            return (
              score >= parseFloat(conditionValue) &&
              score <= parseFloat(conditionValue2)
            );
          default:
            return true;
        }
      }
      return true;
    });
  }

  // Apply sorting
  filteredCandidates.sort((a, b) => {
    const scoreA = getScore(a, scoreType) || 0;
    const scoreB = getScore(b, scoreType) || 0;
    return sortOrder === "ascending" ? scoreA - scoreB : scoreB - scoreA;
  });
  // dispatch(
  //   setCandidateVisibility({
  //     candidateSummaryList: filteredCandidates,
  //   })
  // );
  // Update visibility and order
  candidates.forEach((candidate) => {
    const isVisible = filteredCandidates.some(
      (filtered) =>
        filtered.candidateDetails.candidateId ===
        candidate.candidateDetails.candidateId
    );
    dispatch(
      setCandidateVisibility({
        candidateId: candidate.candidateDetails.candidateId,
        isVisible,
      })
    );
    // if (isVisible) {
    //   const order = filteredCandidates.findIndex(
    //     (filtered) =>
    //       filtered.candidateDetails.candidateId ===
    //       candidate.candidateDetails.candidateId
    //   );
    //   dispatch(
    //     setCandidateOrder({
    //       candidateId: candidate.candidateDetails.candidateId,
    //       order,
    //     })
    //   );
    // }
  });
};

const getScore = (candidate: CandidateSummary, scoreType: ScoreType) => {
  if (scoreType === "yearsOfExperience") {
    return (
      candidate.candidateDetails.resumeDetails?.yearsOfWorkExperience || null
    );
  } else if (scoreType === "overallScore") {
    return candidate.evaluationScores.overallScore;
  } else if (scoreType === "preScreenOverall") {
    return candidate.evaluationScores?.preScreeningScores?.overall;
  } else if (scoreType === "codingOverall") {
    return candidate.evaluationScores?.codingScores?.overall;
  } else if (scoreType === "resumeOverall") {
    return candidate.evaluationScores?.resumeScores.overall;
  } else if (isResumeScoreType(scoreType)) {
    return candidate.evaluationScores.resumeScores[scoreType];
  } else if (isPreScreeningScoreType(scoreType)) {
    return candidate.evaluationScores.preScreeningScores?.[scoreType];
  } else if (isCodingScoreType(scoreType)) {
    return candidate.evaluationScores.codingScores?.[scoreType];
  }
};

const isResumeScoreType = (
  scoreType: ScoreType
): scoreType is keyof ResumeScores => {
  const resumeScoreKeys: (keyof ResumeScores)[] = [
    "overall",
    "relevanceToJD",
    "education",
    "workExperience",
    "certifications",
  ];
  return resumeScoreKeys.includes(scoreType as keyof ResumeScores);
};

const isPreScreeningScoreType = (
  scoreType: ScoreType
): scoreType is keyof PreScreeningScores => {
  const preScreeningScoreKeys: (keyof PreScreeningScores)[] = [
    "subjectMatterExpertise",
    "primarySkillLevel",
    "resumeAuthenticity",
    "communication",
    "conceptClarity",
    "overall",
  ];
  return preScreeningScoreKeys.includes(scoreType as keyof PreScreeningScores);
};

const isCodingScoreType = (
  scoreType: ScoreType
): scoreType is keyof CodingScores => {
  const codingScoreKeys: (keyof CodingScores)[] = [
    "problemSolving",
    "coding",
    "timeManagement",
    "debugging",
    "optimization",
    "communication",
    "overall",
  ];
  return codingScoreKeys.includes(scoreType as keyof CodingScores);
};
