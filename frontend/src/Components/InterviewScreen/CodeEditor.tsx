import { useClerk } from "@clerk/clerk-react";
import Editor from "@monaco-editor/react";
import Button from "@src/Shared/Button/Button";

const CodeEditor = () => {
  const clerk = useClerk();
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
          />
          <div className="flex items-center justify-between">
            <div className="font-medium text-2xl mb-4 mt-5">Output Window</div>
            <Button title="Run Code" />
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
