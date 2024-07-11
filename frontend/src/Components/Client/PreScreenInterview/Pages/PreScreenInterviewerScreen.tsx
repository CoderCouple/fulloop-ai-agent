import { useState } from "react";
import { STEP } from "../Const";
import InterviewerCodeScreen from "./InterviewerCodeScreen";
import InterviewerMainScreen from "./InterviewerMainScreen";

const PreScreenInterviewerScreen = () => {
  const [page, setPage] = useState(STEP.INTERVIEWER_CODE);
  return (
    <>
      {page === STEP.INTERVIEWER_CODE && (
        <InterviewerCodeScreen setPage={setPage} />
      )}
      {page === STEP.INTERVIEWER_SCREEN && <InterviewerMainScreen />}
    </>
  );
};

export default PreScreenInterviewerScreen;
