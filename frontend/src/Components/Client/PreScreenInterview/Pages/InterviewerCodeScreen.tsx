import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import Button from "@src/Shared/Button/Button";
import { STEP, SUCCESS_CODE } from "../Const";
import { setInterviewCode } from "../Redux/preScreenInterviewDetailSlice";
import {
  getInterviewCodesAndStatusApi,
  startInterviewApi,
  StartInterviewRequest,
  StartInterviewResponse,
} from "../../api/API";
import { B2BRootState } from "../../b2bStore";
import { getQueryParameter } from "@src/Shared/Utils";
import Spinner from "@src/Shared/Spinner/Spinner";

interface InterviewerCodeScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const InterviewerCodeScreen = ({ setPage }: InterviewerCodeScreenProps) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const dispatch = useDispatch();

  const currentClientId = localStorage.getItem("clientId");

  const currentJobId = getQueryParameter("jobId");

  const currentCandidateId = getQueryParameter("candidateId");

  const startInterviewRequest: StartInterviewRequest = {
    clientId: currentClientId ?? "",
  };

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInterviewDetails = async () => {
      try {
        setLoading(true);
        if (currentJobId && currentCandidateId) {
          const response = await getInterviewCodesAndStatusApi(
            currentJobId,
            currentCandidateId
          );
          const interview = response.interviews.find(
            (interview) => interview.interviewType === "PRE_SCREENING_COLLAB"
          );
          if (interview) {
            dispatch(setInterviewCode(interview.interviewCode));
          }
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
        console.error("Error fetching interview details:", error);
      }
    };

    fetchInterviewDetails();
  }, [currentJobId, currentCandidateId, dispatch]);

  const currentInterviewCode = useSelector(
    (state: B2BRootState) => state.preScreenInterviewDetail.interviewCode
  );

  const onClickSubmit = async () => {
    try {
      setLoading(true);
      const response: StartInterviewResponse = await startInterviewApi(
        currentInterviewCode,
        startInterviewRequest
      );
      if (response && response.data.statusCode === SUCCESS_CODE) {
        setPage(STEP.INTERVIEWER_SCREEN);
        setErrorMessage(null);
      } else {
        setErrorMessage(response.data.result);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setErrorMessage("Invalid Interview Code");
    }
  };

  if (loading) {
    return (
      <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center">
        <Spinner height={28} width={28} />
      </div>
    );
  }

  return (
    <div className="mx-8 mt-4">
      <div className="text-2xl font-semibold mb-4">Welcome</div>
      <div className="overflow-hidden rounded-lg bg-white-50 shadow">
        <div className="px-6 py-5">
          <div className="border-b-2 mb-2 font-semibold text-lg">
            Instructions
          </div>
          <div className="flex justify-between">
            <div>
              <label className="block text-sm font-medium leading-6 text-gray-900">
                Candidate's Interview Code
              </label>
              <div className="mt-2">
                <input
                  className="block w-72 rounded-md border-0 px-1.5 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-stone-400"
                  value={currentInterviewCode}
                  onChange={(e) => {
                    dispatch(setInterviewCode(e.target.value));
                  }}
                />
              </div>
            </div>
            <div className="flex justify-end flex-col">
              <Button
                title="Submit"
                disabled={currentInterviewCode.length === 0}
                onClick={onClickSubmit}
              />
            </div>
          </div>
          {errorMessage && (
            <div className="mt-4 text-red-500">{errorMessage}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewerCodeScreen;
