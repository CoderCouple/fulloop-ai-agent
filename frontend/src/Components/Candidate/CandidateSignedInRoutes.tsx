import { Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import store from "@src/store/store";
import TopBar from "./common/Navigation/TopBar";
import InterviewScreen from "./CodingInterview/InterviewScreen";
import Feedback from "./CodingInterview/FeedbackScreen/Feedback";
import Prescreen from "./Prescreen/Pages/Prescreen";
import IndividualCandidateSummary from "../Client/CandidatePage/IndividualCandidateSummary";
import CandidateProfile from "@src/Shared/Components/CandidateProfile/CandidateProfile";
import CandidateHomePage from "@src/Components/Candidate/HomePage/Pages/CandidateHomePage";

const CandidateSignedInRoutes = () => {
  const { signOut } = useAuth();

  useEffect(() => {
    window.onpopstate = () => {
      signOut();
      window.location.assign("/");
    };
  }, []);
  return (
    <Provider store={store}>
      <TopBar />
      <Routes>
        (
        <>
          <Route
            path="/"
            element={
              <>
                <CandidateHomePage />
                {/* <ErrorMessage open={true} /> */}
              </>
            }
          />
          <Route
            path="/interview"
            element={
              <>
                <InterviewScreen />
                {/* <ErrorMessage open={true} /> */}
              </>
            }
          />
          <Route
            path="feedback"
            element={
              <>
                <Feedback />
                {/* <ErrorMessage open={true} /> */}
              </>
            }
          />
          <Route path="prescreen" element={<Prescreen />} />
          <Route
            path="/candidate-page"
            element={<IndividualCandidateSummary />}
          />
          <Route path="/candidate-profile" element={<CandidateProfile />} />
        </>
        )
      </Routes>
    </Provider>
  );
};

export default CandidateSignedInRoutes;