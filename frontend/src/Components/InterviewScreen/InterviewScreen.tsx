import ChatWindow from "./ChatWindow";
import CodeEditor from "./CodeEditor";

const InterviewScreen = () => {
  return (
    <div className="w-full p-8 bg-box-stock-900">
      <div className="p-6 bg-white-50 shadow sm:rounded-3xl w-full flex h-[85vh]">
        <CodeEditor />
        <ChatWindow />
      </div>
    </div>
  );
};

export default InterviewScreen;
