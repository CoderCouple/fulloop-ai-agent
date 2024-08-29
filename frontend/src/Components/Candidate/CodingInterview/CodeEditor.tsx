import { useClerk } from "@clerk/clerk-react";
import Editor from "@monaco-editor/react";
import Button from "@src/Shared/Button/Button";
import {
  updateCode,
  setToken,
  updateOutput,
  updateError,
  updateCodingTime,
  updateCodeAdditions,
  updateErrorList,
  updateTestcaseRunTimes,
  updateCodeDeletions,
  updateCtrlC,
  updateCtrlV,
  updateInactiveTimes,
  updateCursorPosition
} from "@src/store/features/sessionSlice";
import { IRootState } from "@src/store/store";
import { useState, useEffect, useRef } from "react";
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

  const codingFlag = useSelector((state: IRootState) => state.session.timings.activityTimes.codingTime);

  const sessionId = useSelector((state: IRootState) => state.session.id);
  console.log('sessionId === ', sessionId); //--------------------


  const globalTime = useSelector((state: IRootState) => state.session.timings.globalTime);  // Code to handle tab changes
  const lastHiddenTimeRef = useRef<number | null>(null);
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab is hidden, store the current globalTime as the start time
        lastHiddenTimeRef.current = globalTime;
        //console.log('Tab became hidden at globalTime =', globalTime);
      } else {
        // Tab is visible again, calculate the interval and store it
        if (lastHiddenTimeRef.current !== null) {
          const interval: [number, number] = [lastHiddenTimeRef.current, globalTime];
          dispatch(updateInactiveTimes(interval));
          //console.log('Tab became visible again at globalTime =', globalTime, 'interval =', interval);
          lastHiddenTimeRef.current = null; // Reset the last hidden time
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [dispatch, globalTime]);


  const [editorInstance, setEditorInstance] = useState<any>(null);    // Code to handle cursor position
  //const [cursorPosition, setCursorPosition] = useState<{ lineNumber: number, column: number }>({ lineNumber: 1, column: 1 });
  const handleCursorPositionChange = (event: any) => {
    const position = event.position;
    //setCursorPosition(position); // Update the state with the new cursor position
    dispatch(updateCursorPosition([position.lineNumber,position.column]));
  };
  useEffect(() => {
    if (editorInstance) {
      editorInstance.onDidChangeCursorPosition(handleCursorPositionChange);
    }
  }, [editorInstance]);


  const codeEditorRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {                                         // For backspace logging + ctrlC/ctrlV
    const handleKeyDown = (event: KeyboardEvent) => {
      // Detecting Ctrl+C (Copy)
      if (event.key === 'c' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault(); // Prevent default just in case
        dispatch(updateCtrlC());
      }

      // Detecting Ctrl+V (Paste)
      if (event.key === 'v' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault(); // Prevent default just in case
        dispatch(updateCtrlV());
      }
    };
    if (codeEditorRef.current){
      codeEditorRef.current.addEventListener('keydown', handleKeyDown);
    }

    // window.addEventListener('keydown', handleKeyDown);

    return () => {
      codeEditorRef.current?.removeEventListener('keydown', handleKeyDown);
    };
  }, [dispatch, globalTime]);


  // Function to handle content changes
  const [additionsBuffer, setAdditionsBuffer] = useState<string[]>([]); // Code for logging incremental code and deletions
  const [deletionsBuffer, setDeletionsBuffer] = useState<string[]>([]);

  const handleContentChange = (event: any) => {
    const model = editorInstance.getModel();

    event.changes.forEach((change: any) => {
      if (change.text) { // Only consider additions, not deletions
        setAdditionsBuffer(prev => [...prev, change.text]);
      } else if (change.rangeLength > 0) {
        // Log deletions, rangeLength > 0 indicates a deletion occurred
        // Log deletions, extract the deleted text
        const startPosition = model.getPositionAt(change.rangeOffset);
        const endPosition = model.getPositionAt(change.rangeOffset + change.rangeLength);
        const deletedText = model.getValueInRange({
          startLineNumber: startPosition.lineNumber,
          startColumn: startPosition.column,
          endLineNumber: endPosition.lineNumber,
          endColumn: endPosition.column
        });
        setDeletionsBuffer(prev => [...prev, deletedText]);
      }
    });
  };
  // Effect to handle the editor mount and set up the change listener
  useEffect(() => {
    if (editorInstance) {
      editorInstance.onDidChangeModelContent(handleContentChange);
    }
  }, [editorInstance]);
   // Interval effect to store additions every 10 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      if (additionsBuffer.length > 0) {
        dispatch(updateCodeAdditions(additionsBuffer.join('')));
        setAdditionsBuffer([]); // Clear the buffer after dispatching
      }
    }, 8000); // Every 8 seconds

    return () => clearInterval(intervalId); // Cleanup the interval on component unmount
  }, [additionsBuffer, dispatch]);

  // Interval effect to store deletions every 10 seconds
  useEffect(() => {
    const intervalId = setInterval(() => {
      if (deletionsBuffer.length > 0) {
        dispatch(updateCodeDeletions(deletionsBuffer.join('')));
        setDeletionsBuffer([]); // Clear the buffer after dispatching
      }
    }, 8000); // Every 8 seconds

    return () => clearInterval(intervalId); // Cleanup the interval on component unmount
  }, [deletionsBuffer, dispatch]);

  const handleEditorMount = (editor: any) => {
    setEditorInstance(editor);
  };
  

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

  const handleButtonClick = async () => {
    setShowOutputWindow(true);

    if(codingFlag === -1){              // Records time when run button was hit for the first time
      dispatch(updateCodingTime(globalTime));
    }
    dispatch(updateTestcaseRunTimes()); //Records time when a testcase was run

    try {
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
        if(output.standardError){
          dispatch(updateErrorList(output.standardError));
        }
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
        <div ref={codeEditorRef} className="overflow-y-scroll">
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
            onMount={handleEditorMount} // added to log incremental code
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
              onClick={handleButtonClick}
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
