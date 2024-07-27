// src/permissions.ts
import { useUser } from "@clerk/clerk-react";
import {
  isEmailWhitelistedForResume,
  isEmailWhitelistedForPrescreen,
  isEmailWhitelistedForCoding,
  isEmailWhitelistedForOverall,
  isGodMode,
} from "./WhiteList";
import { useSelector, useDispatch } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import { useEffect } from "react";
import { setGodMode } from "../../Store/jobSlice";

export const useTabPermissions = () => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress || "";
  const selectedCandidate = useSelector(
    (state: B2BRootState) => state.candidateSummary.selectedCandidateId
  );
  const currentCandidate = useSelector((state: B2BRootState) =>
    state.candidateSummary.candidateSummaries.find(
      (candidateSummary) =>
        candidateSummary.candidateDetails.candidateId === selectedCandidate
    )
  );
  const isValidScore = (score: number | null | string | undefined): boolean => {
    return (
      score !== null &&
      score !== "" &&
      score !== "-" &&
      typeof score === "number" &&
      score > 0 &&
      score !== undefined
    );
  };

  const canViewResume = isEmailWhitelistedForResume(email);
  const canViewResumeIndividualPage =
    isEmailWhitelistedForResume(email) &&
    isValidScore(currentCandidate?.evaluationScores.resumeScores.overall);
  const canViewPrescreen = isEmailWhitelistedForPrescreen(email);
  const canViewPrescreenIndividualPage =
    isEmailWhitelistedForPrescreen(email) &&
    isValidScore(
      currentCandidate?.evaluationScores.preScreeningScores?.overall
    );
  const canViewCoding = isEmailWhitelistedForCoding(email);
  const canViewCodingIndividualPage =
    isEmailWhitelistedForCoding(email) &&
    isValidScore(currentCandidate?.evaluationScores.codingScores?.overall);
  const canViewOverall = isEmailWhitelistedForOverall(email);
  const canViewOverallIndividualPage =
    isEmailWhitelistedForOverall(email) &&
    isValidScore(currentCandidate?.evaluationScores.overallScore);
  const isGodModeOn = isGodMode(email);

  const dispatch = useDispatch();
  useEffect(() => {
    if (user) {
      console.log("--00");
      dispatch(setGodMode(isGodModeOn));
    }
  }, []);

  return {
    canViewResume,
    canViewResumeIndividualPage,
    canViewPrescreen,
    canViewPrescreenIndividualPage,
    canViewCoding,
    canViewCodingIndividualPage,
    canViewOverall,
    canViewOverallIndividualPage,
    isGodModeOn,
  };
};
