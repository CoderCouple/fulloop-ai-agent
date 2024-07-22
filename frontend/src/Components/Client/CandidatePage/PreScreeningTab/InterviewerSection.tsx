import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { B2BRootState } from "../../b2bStore";
import { updateInterviewerDetails } from "../../Store/PreScreenDetailSlice";
import Button from "@src/Shared/Button/Button";
import {
  saveInterviewerEvaluation,
  InterviewerEvaluation,
} from "../../api/API";

export const InterviewerSection: React.FC = () => {
  const dispatch = useDispatch();

  const interviewerDetails = useSelector(
    (state: B2BRootState) => state.preScreenDetail.interviewerDetails
  );

  const [editMode, setEditMode] = useState(false);
  const [overallScore, setOverallScore] = useState<string>(
    interviewerDetails?.overallScore !== undefined &&
      interviewerDetails?.overallScore !== null
      ? interviewerDetails?.overallScore.toString()
      : ""
  );
  const [feedback, setFeedback] = useState(interviewerDetails?.feedback || "");
  const [scoreError, setScoreError] = useState("");

  const jobId = useSelector(
    (state: B2BRootState) => state.candidateSummary.jobId
  ); // Ensure this is correctly fetched from the store
  const candidateId = useSelector(
    (state: B2BRootState) => state.candidateSummary.selectedCandidateId
  ); // Ensure this is correctly fetched from the store

  const handleSave = async () => {
    const score = parseInt(overallScore, 10);
    if (isNaN(score) || score < 0 || score > 10) {
      setScoreError("Score must be a number between 0 and 10.");
      return;
    }
    setScoreError("");

    // Update the Redux store
    dispatch(updateInterviewerDetails({ overallScore: score, feedback }));

    // Prepare the data for the API request
    const evaluationData: InterviewerEvaluation = {
      jobId,
      candidateId,
      evaluation: {
        scores: { overall: score },
        feedbacks: { overall: feedback },
      },
    };

    try {
      // Save the evaluation data to the database
      await saveInterviewerEvaluation(evaluationData);
    } catch (error) {
      console.error("Failed to save interviewer evaluation:", error);
    }

    setEditMode(false);
  };

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setOverallScore(value);
    const score = parseInt(value, 10);
    if (isNaN(score) || score < 0 || score > 10) {
      setScoreError("Score must be a number between 0 and 10.");
    } else {
      setScoreError("");
    }
  };

  return (
    <div className="bg-white-50 rounded-lg p-4 mt-4">
      <h3 className="text-xl font-semibold">Interviewer Score</h3>
      {editMode ? (
        <>
          <input
            type="number"
            value={overallScore}
            onChange={handleScoreChange}
            className="border rounded p-2 w-full mt-2"
          />
          {scoreError && <p className="text-red-500">{scoreError}</p>}
        </>
      ) : (
        <p className="text-gray-600">
          {overallScore || "Interviewer Score not given yet"}
        </p>
      )}

      <h3 className="text-xl font-semibold mt-4">Interviewer Feedback</h3>
      {editMode ? (
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className="border rounded p-2 w-full mt-2"
        />
      ) : (
        <p className="text-gray-600">
          {feedback || "Interviewer Feedback not given yet"}
        </p>
      )}

      <div className="mt-4">
        {editMode ? (
          <Button title="Save" className="ms-2" onClick={handleSave} />
        ) : (
          <Button title="Edit" className="ms-2" onClick={handleEdit} />
        )}
      </div>
    </div>
  );
};
