import { IRootState } from "@src/store/store";
import ChatWindow from "./ChatWindow";
import CodeEditor from "./CodeEditor";
import { useSelector } from "react-redux";
import { useEffect } from "react";
// import useFirebase from "../../firebase/hooks/UseFirebase";
import { useAuth } from "@clerk/clerk-react";
import Splitter from "@src/Shared/Splitter/Splitter";

const InterviewScreen = () => {
  const { signOut } = useAuth();
  const interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  // const { saveState } = useFirebase();
  useEffect(() => {
    //console.log("Value of interview type : ", interviewType)
    if (interviewType === null) {
      signOut();
      window.location.assign("/");
    }
    //  saveState("useEffect - InterviewScreen");
  }, []);

  return (
    <div className="w-full p-8 bg-box-stock-900">
      <div className="p-6 bg-white-50 shadow sm:rounded-3xl w-full flex h-[85vh]">
        <Splitter LeftComp={<CodeEditor />} RightComp={<ChatWindow />} />
      </div>
    </div>
  );
};

export default InterviewScreen;
