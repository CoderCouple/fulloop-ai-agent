import { Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import JobDescription from "../Dashboard/JobDescription";
import b2bStore from "@src/client/b2bStore";
import IndividualCandidateSummary from "../../Components/CandidatePage/IndividualCandidateSummary";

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
      </Routes>
    </Provider>
  );
};

export default ClientSignedInRoutes;
