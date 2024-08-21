import { useClerk } from "@clerk/clerk-react";
import Editor from "@monaco-editor/react";
import Button from "@src/Shared/Button/Button";
import {
  updateCode,
  setToken,
  updateOutput,
  updateError,
  addNumberOfRuns,
} from "@src/store/features/sessionSlice";
import { IRootState } from "@src/store/store";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  SubmissionPostRequest,
  encode,
  getSubmission,
  postSubmission,
} from "@src/api/API";
import OutputWindow from "./OutputWindow";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import { InterviewTypes, Judge0Status } from "@src/Shared/const";
import usePreptor from "../common/Preptor/Preptor2";

const CodeEditor = () => {
  const clerk = useClerk();

  const code = useSelector((state: IRootState) => state.session.code);
  const [showOutputWindow, setShowOutputWindow] = useState(false);

  //@ts-ignore
  const [currentCode, setCurrentCode] = useState("");
  //@ts-ignore
  const [currentToken, setCurrentToken] = useState("");
  const [isCodeExecuting, setIsCodeExecuting] = useState(false);
  const language = useSelector((state: IRootState) => state.session.language);
  const interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  const mode = useSelector((state: IRootState) => state.session.mode);
  const disableEditor =
    interviewType === InterviewTypes.SCREENING_INTERVIEW &&
    (mode === "questioning" || mode === "");
  const { getPreptorMessage } = usePreptor();

  const dispatch = useDispatch();

  const dispatchToken = (value: string | undefined) => {
    if (typeof value === "string") {
      setCurrentToken(value);
      dispatch(setToken(value));
    }
  };

  const dispatchCode = (value: string | undefined) => {
    if (typeof value === "string") {
      setCurrentCode(value);
      dispatch(updateCode(value));
    }
  };

  const sendCode = () => {
    //console.log("Sending code to Preptor" + code.content);
    getPreptorMessage(code.content);
  };

  const submissionPostRequest: SubmissionPostRequest = {
    languageId: language.id,
    sourceCode: encode(code.content),
    stdin: "",
  };

  const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const handleRunButtonClick = async () => {
    setShowOutputWindow(true);
    try {
      dispatch(addNumberOfRuns());
      setIsCodeExecuting(true);
      const response = await postSubmission(submissionPostRequest);
      const newToken = response.token;
      dispatchToken(newToken);
      setCurrentCode(newToken);
      sendCode();

      await delay(1000);
      let isCompleted: Boolean = false;
      let time: number = 0;
      while (!isCompleted) {
        await delay(1000);
        const output = await getSubmission(newToken);
        if (output.status.id == Judge0Status.ACCEPTED && time <= 5) {
          isCompleted = true;
          dispatch(
            updateOutput({ output: output.output, statusId: output.status.id })
          );
        }
        if (output.status.id >= Judge0Status.TIME_LIMIT_EXCEEDED) {
          isCompleted = true;
          dispatch(
            updateError({
              errorMessage: output.message || "",
              standardError: output.standardError || "",
              statusId: output.status.id,
              compileErrorMessage: output.compileOutput || "",
            })
          );
        } else if (time > 5) {
          console.error("Taking too much time");
          isCompleted = true;
        }
        time++;
      }
    } catch (error) {
      console.error("Error posting submission:", error);
    }
    setIsCodeExecuting(false);
    setShowOutputWindow(true);
  };

  const languageName = language.name.toLowerCase();
  const languageHighlight =
    languageName == "c++" ? "cpp" : language.name.toLowerCase();
  const options = {
    minimap: { enabled: false }, // This disables the minimap
    readOnly: disableEditor,
  };

  //console.log(code.content);
  return (
    <div className="flex flex-col">
      <div className="font-medium text-2xl mb-2">Program Window</div>
      {disableEditor && (
        <div className="mb-4">
          Please discuss your approach with Pi before moving to coding
        </div>
      )}
      {clerk.loaded ? (
        <div className="overflow-y-scroll">
          <Editor
            height={showOutputWindow ? "30vh" : "60vh"}
            language={languageHighlight}
            width="100%"
            className="border border-solid"
            keepCurrentModel={true}
            onChange={dispatchCode}
            defaultValue={code.content}
            value={code.content}
            options={options}
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center mb-4 mt-5 gap-3">
              <div className="font-medium text-2xl">Output Window</div>
              {showOutputWindow ? (
                <div onClick={() => setShowOutputWindow(false)}>
                  <ChevronUpIcon className="-ml-0.5 h-6 w-6 stroke-2 cursor-pointer" />
                </div>
              ) : (
                <div onClick={() => setShowOutputWindow(true)}>
                  <ChevronDownIcon className="-ml-0.5 h-6 w-6 stroke-2 cursor-pointer" />
                </div>
              )}
            </div>

            <Button
              title="Run Code"
              onClick={handleRunButtonClick}
              disabled={isCodeExecuting}
            />
          </div>
        </div>
      ) : (
        <div className="h-full justify-center flex items-center text-lg">
          Loading...
        </div>
      )}
      <OutputWindow
        showOutputWindow={showOutputWindow}
        isCodeRunning={isCodeExecuting}
      />
    </div>
  );
};

export default CodeEditor;
