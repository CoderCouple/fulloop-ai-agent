import Button from "@src/Shared/Button/Button";
import { STEP } from "../Const";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { setInterviewCode } from "../Redux/preScreenInterviewDetailSlice";

interface InterviewerCodeScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const InterviewerCodeScreen = ({ setPage }: InterviewerCodeScreenProps) => {
  const [code, setCode] = useState("");
  const dispatch = useDispatch();

  const onClickSubmit = (interviewCode: string) => {
    dispatch(setInterviewCode(interviewCode));
    setPage(STEP.INTERVIEWER_SCREEN);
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
        </div>
      </div>
    </div>
  );
};

export default InterviewerCodeScreen;
