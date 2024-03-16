import { useClerk } from "@clerk/clerk-react";
import Editor from "@monaco-editor/react";
import Button from "@src/Shared/Button/Button";
import {
  addMessage,
  updateCode,
  setToken,
  updateOutput,
} from "@src/app/features/sessionSlice";
import { IRootState } from "@src/app/store";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { encode } from "../../api/API";
import {
  SubmissionPostRequest,
  SubmissionPostResponse,
  getSubmission,
  postSubmission,
} from "@src/api/API";

const CodeEditor = () => {
  const clerk = useClerk();

  const code = useSelector((state: IRootState) => state.session.code);

  const [currentCode, setCurrentCode] = useState("");
  const [currentToken, setCurrentToken] = useState("");
  const language = useSelector((state: IRootState) => state.session.language);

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
    const date = new Date();
    const timeNow = date.getHours() + ":" + date.getMinutes();
    dispatch(
      addMessage({
        value: currentCode,
        type: "code",
        role: "User",
        time: timeNow,
      })
    );
  };

  const submissionPostRequest: SubmissionPostRequest = {
    languageId: language.id,
    sourceCode: encode(code.content),
    stdin: "",
  };

  const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const handleButtonClick = async () => {
    try {
      const response = await postSubmission(submissionPostRequest);
      const newToken = response.token;
      dispatchToken(newToken);
      setCurrentCode(newToken);

      await delay(1000);
      let isCompleted: Boolean = false;
      let time: number = 0;
      while (!isCompleted) {
        await delay(1000);
        const output = await getSubmission(newToken);
        if (output.status.id == 3 && time <= 5) {
          isCompleted = true;
          dispatch(updateOutput(output.output));
        } else if (time > 5) {
          console.error("Taking too much time");
          isCompleted = true;
        }
        time++;
      }
    } catch (error) {
      console.error("Error posting submission:", error);
    }
  };

  const languageName = language.name.toLowerCase();
  const languageHighlight =
    languageName == "c++" ? "cpp" : language.name.toLowerCase();

  return (
    <div className="w-2/3 flex flex-col">
      <div className="font-medium text-2xl mb-4">Program Window</div>
      {clerk.loaded ? (
        <div className="overflow-scroll">
          <Editor
            height="65vh"
            language={languageHighlight}
            width="100%"
            className="border border-solid"
            keepCurrentModel={true}
            onChange={dispatchCode}
            defaultValue={code.content}
          />
          <div className="flex items-center justify-between">
            <div className="font-medium text-2xl mb-4 mt-5">
              Output Window <br />
              {code.output}
            </div>
            <Button title="Run Code" onClick={handleButtonClick} />
          </div>
        </div>
      ) : (
        <div className="h-full justify-center flex items-center text-lg">
          Loading...
        </div>
      )}
    </div>
  );
};

export default CodeEditor;
