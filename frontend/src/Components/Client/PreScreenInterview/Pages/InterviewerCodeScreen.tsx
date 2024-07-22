import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import Button from "@src/Shared/Button/Button";
import { STEP, SUCCESS_CODE } from "../Const";
import { setInterviewCode } from "../Redux/preScreenInterviewDetailSlice";
import {
  startInterviewApi,
  StartInterviewRequest,
  StartInterviewResponse,
} from "../../api/API";
import { B2BRootState } from "../../b2bStore";

interface InterviewerCodeScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const InterviewerCodeScreen = ({ setPage }: InterviewerCodeScreenProps) => {
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const dispatch = useDispatch();

  const currentClientId = useSelector(
    (state: B2BRootState) => state.client.client_id
  );

  const startInterviewRequest: StartInterviewRequest = {
    clientId: currentClientId,
  };

  const onClickSubmit = async (interviewCode: string) => {
    try {
      const response: StartInterviewResponse = await startInterviewApi(
        interviewCode,
        startInterviewRequest
      );
      if (response && response.data.statusCode === SUCCESS_CODE) {
        dispatch(setInterviewCode(interviewCode));
        setPage(STEP.INTERVIEWER_SCREEN);
        setErrorMessage(null);
      } else {
        setErrorMessage("Invalid Interview Code");
      }
    } catch (error) {
      setErrorMessage("Invalid Interview Code");
    }
  };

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
                Enter Candidate's Interview Code
              </label>
              <div className="mt-2">
                <input
                  className="block w-72 rounded-md border-0 px-1.5 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-stone-400"
                  placeholder="12345"
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end flex-col">
              <Button
                title="Submit"
                disabled={code.length === 0}
                onClick={() => onClickSubmit(code)}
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
