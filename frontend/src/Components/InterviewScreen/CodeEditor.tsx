import { useClerk } from "@clerk/clerk-react";
import Editor from "@monaco-editor/react";
import Button from "@src/Shared/Button/Button";
import { addMessage, updateCode } from "@src/app/features/sessionSlice";
<<<<<<< HEAD
<<<<<<< HEAD
import { IRootState } from "@src/app/store";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
=======
import { useState } from "react";
import { useDispatch } from "react-redux";
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
=======
import { IRootState } from "@src/app/store";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
>>>>>>> aabd2dd (additional_changes)

const CodeEditor = () => {
  const clerk = useClerk();
  const [currentCode, setCurrentCode] = useState("");
<<<<<<< HEAD
<<<<<<< HEAD
  const code = useSelector(
    (state: IRootState) => state.session.code
  );
=======
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
=======
  const code = useSelector(
    (state: IRootState) => state.session.code
  );
>>>>>>> aabd2dd (additional_changes)
  const dispatch = useDispatch();

  const dispatchCode = (value: string | undefined) => {
    console.log(value);
    if(typeof value === "string") { 
      setCurrentCode(value)
      dispatch(updateCode(value)) 
    }
  }

  const sendCode = () => {
    const date = new Date();
    const timeNow = date.getHours() + ":" + date.getMinutes();
    dispatch(addMessage(
      {
        value: currentCode,
        type: "code",
        role: "User",
        time: timeNow,
      }
    ))
  }

  return (
    <div className="w-2/3 flex flex-col">
      <div className="font-medium text-2xl mb-4">Program Window</div>
      {clerk.loaded ? (
        <div className="overflow-scroll">
          <Editor
            height="65vh"
            language="java"
            width="100%"
            className="border border-solid"
            keepCurrentModel={true}
            onChange={dispatchCode}
<<<<<<< HEAD
<<<<<<< HEAD
            defaultValue={code.content}
=======
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
=======
            defaultValue={code.content}
>>>>>>> aabd2dd (additional_changes)
          />
          <div className="flex items-center justify-between">
            <div className="font-medium text-2xl mb-4 mt-5">Output Window</div>
            <Button 
              title="Run Code" 
              onClick={sendCode}
            />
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
