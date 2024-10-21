import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import {
  updateInterviewerDetails,
  updateInterviewerFeedback,
  updateInterviewerScore,
  updateSuspicion,
} from "../../Store/PreScreenDetailSlice";
import Button from "@src/Shared/Button/Button";
import {
  saveInterviewerEvaluation,
  InterviewerEvaluation,
} from "../../api/API";
import CheatingSuspicion from "./CheatingSuspicion";

export const InterviewerSection: React.FC = () => {
  const dispatch = useDispatch();

  const interviewerOverallScore = useSelector(
    (state: B2BRootState) =>
      state.preScreenDetail.preScreenDetails?.evaluation?.interviewerScores
        ?.overall
  );

  const interviewerOverallFeedback = useSelector(
    (state: B2BRootState) =>
      state.preScreenDetail.preScreenDetails?.evaluation?.interviewerFeedback
        ?.overall
  );

  const [editMode, setEditMode] = useState(false);
  const [scoreError, setScoreError] = useState("");

  const suspicion = useSelector(
    (state: B2BRootState) => state.preScreenDetail.interviewerSuspicion ?? ""
  );

  const jobId = useSelector((state: B2BRootState) => state.job.selectedJobId);
  const candidateId = useSelector(
    (state: B2BRootState) => state.candidateSummary.selectedCandidateId
  );

  const handleSave = async () => {
    const score = Number(interviewerOverallScore);
    const feedback = interviewerOverallFeedback ?? "";
    if (isNaN(score) || score < 0 || score > 10) {
      setScoreError("Score must be a number between 0 and 10.");
      return;
    }
    setScoreError("");

    dispatch(updateInterviewerDetails({ score, feedback }));

    const evaluationData: InterviewerEvaluation = {
      jobId,
      candidateId,
      evaluation: {
        scores: { overall: score },
        feedbacks: { overall: feedback },
        suspicion: suspicion,
      },
    };

    try {
      await saveInterviewerEvaluation(evaluationData);
    } catch (error) {
      console.error("Failed to save interviewer evaluation:", error);
    }

    setEditMode(false);
  };

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const score = parseInt(value, 10);
    dispatch(updateInterviewerScore(score));
    if (isNaN(score) || score < 0 || score > 10) {
      setScoreError("Score must be a number between 0 and 10.");
    } else {
      setScoreError("");
    }
  };

  const handleSuspicionSave = (suspicion: string | null) => {
    dispatch(updateSuspicion(suspicion));
  };

  return (
    <div className="bg-white-50 rounded-lg p-4 mt-4">
      <h3 className="text-xl font-semibold">Interviewer Score</h3>
      {editMode ? (
        <>
          <input
            type="number"
            value={interviewerOverallScore}
            onChange={handleScoreChange}
            className="border rounded p-2 w-full mt-2"
          />
          {scoreError && <p className="text-red-500">{scoreError}</p>}
        </>
      ) : (
        <p className="text-gray-600">
          {interviewerOverallScore || "Interviewer Score not given yet"}
        </p>
      )}

      <h3 className="text-xl font-semibold mt-4">Interviewer Feedback</h3>
      {editMode ? (
        <textarea
          value={interviewerOverallFeedback}
          onChange={(e) => dispatch(updateInterviewerFeedback(e.target.value))}
          className="border rounded p-2 w-full mt-2"
        />
      ) : (
        <p className="text-gray-600">
          {interviewerOverallFeedback || "Interviewer Feedback not given yet"}
        </p>
      )}
      <CheatingSuspicion
        isEditMode={editMode}
        onSave={handleSuspicionSave}
        setEditMode={setEditMode}
      />
      <div className="mt-4 ml-0">
        {editMode ? (
          <Button title="Save" className="ms-2" onClick={handleSave} />
        ) : (
          <Button
            title="Edit"
            className="ms-2"
            onClick={() => setEditMode(true)}
          />
        )}
      </div>
    </div>
  );
};