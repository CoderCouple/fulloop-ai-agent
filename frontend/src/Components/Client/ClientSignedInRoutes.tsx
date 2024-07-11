import { Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import b2bStore from "./b2bStore";
import JobDescription from "./Dashboard/JobDescription";
import IndividualCandidateSummary from "./CandidatePage/IndividualCandidateSummary";
import PreScreenInterviewerScreen from "./PreScreenInterview/Pages/PreScreenInterviewerScreen";
import TopBar from "./Dashboard/TopBar";

const ClientSignedInRoutes = () => {
  const { signOut } = useAuth();

  useEffect(() => {
    window.onpopstate = () => {
      signOut();
      window.location.assign("/");
    };
  }, []);
  return (
    <Provider store={b2bStore}>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <JobDescription />
            </>
          }
        />

        <Route
          path="/candidate-page"
          element={
            <>
              <IndividualCandidateSummary />
            </>
          }
        />
        <Route
          path="/prescreen-interview"
          element={
            <>
              <TopBar />
              <PreScreenInterviewerScreen />
            </>
          }
        />
      </Routes>
    </Provider>
  );
};

export default ClientSignedInRoutes;
