import { BrowserRouter, Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/Feedback/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";

const SignedInRoutes = () => {
  return (
    <>
      <TopBar />
      <Routes>
        <Route path="/" element={<InterviewScreen />} />
        <Route path="feedback" element={<Feedback />} />
      </Routes>
    </>
  );
};

export default SignedInRoutes