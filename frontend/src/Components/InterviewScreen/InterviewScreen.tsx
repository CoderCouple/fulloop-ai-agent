import { IRootState } from "@src/app/store";
import ChatWindow from "./ChatWindow";
import CodeEditor from "./CodeEditor";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@src/Shared/const";
import { useEffect } from "react";
import useFirebase from "../../firebase/hooks/UseFirebase";

const InterviewScreen = () => {
  const navigate = useNavigate();
  const interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  useEffect(() => {
    if (interviewType === null) {
      navigate(PATHS.INTERVIEW_START);
    }
  }, []);

  const { saveState } = useFirebase();
  useEffect(() => {
    saveState();
  }, []);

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
