import Button from "@src/Shared/Button/Button";
import { STEP } from "../PrescreenConst";
import { useState } from "react";

interface InfoScreenProps {
  setPage: React.Dispatch<React.SetStateAction<STEP>>;
}

const InfoScreen = ({ setPage }: InfoScreenProps) => {
  const [code, setCode] = useState("");
  const onClickSubmit = () => {
    setPage(STEP.QUESTION_PAGE);
  };

  return (
    <div className="mx-8 mt-4">
      <div className="text-2xl font-semibold mb-4">Welcome</div>
      <div className="overflow-hidden rounded-lg bg-white-50 shadow">
        <div className="px-6 py-5">
          <div className="border-b-2 mb-2 font-semibold text-lg">
            Instructions
          </div>
          <ul className="list-disc ms-3 mb-5">
            <li>
              You will have a total of 1 minute to complete each question.
              Please ensure you manage your time effectively to answer all
              questions.
            </li>
            <li>
              The assessment consists of multiple questions based on the
              relevant skills required for the job.
            </li>
            <li>
              Ensure you have a stable internet connection. Use a modern web
              browser (e.g., Chrome, safari) to access the assessment platform.
            </li>
            <li>
              In the event that you encounter any unforeseen issues or
              disruptions during the assessment, you can re-enter your unique
              code to continue the remaining questions from where you left off.
            </li>
          </ul>
          <div className="flex justify-between">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium leading-6 text-gray-900"
              >
                Enter Interview Code
              </label>
              <div className="mt-2">
                <input
                  className="block w-72 rounded-md border-0 px-1.5 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-inset focus:ring-stone-400"
                  placeholder="12345"
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
            </div>
            {/* </div> */}
            {/* <div className="flex mt-4 justify-end"> */}
            <div className="flex justify-end flex-col">
              <Button
                title="Submit"
                disabled={code.length === 0}
                onClick={onClickSubmit}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoScreen;
