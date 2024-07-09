import EndPage from "./EndPage";
import InfoScreen from "./InfoScreen";
import { STEP } from "../PrescreenConst";
import QuestionScreen from "./QuestionScreen";
import { useState } from "react";

const Prescreen = () => {
  const [page, setPage] = useState(STEP.INFO_PAGE);

  // need to check the status of the code

  return (
    <>
      {page === STEP.INFO_PAGE && <InfoScreen setPage={setPage} />}
      {page === STEP.QUESTION_PAGE && <QuestionScreen setPage={setPage} />}
      {page === STEP.END_PAGE && <EndPage />}
    </>
  );
};

export default Prescreen;
