import { Route, Routes, useLocation } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";
// @ts-ignore

import InterviewStart from "../InterviewStartPage/InterviewStart";
//import ErrorMessage from "../InterviewStartPage/Error";
import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import JobDescription from "../Dashboard/JobDescription";
// import Prescreen from "../Prescreen/Prescreen";

const SignedInRoutes = () => {
  const { signOut } = useAuth();
  useEffect(() => {
    window.onpopstate = () => {
      signOut();
      window.location.assign("/");
    };
  }, []);

  const location = useLocation();
  return (
    <Provider store={store}>
      {location.pathname !== "/" && <TopBar />}
      <Routes>
        <Route
          path="/"
          element={
            <>
              {/* <InterviewStart /> */}
              <JobDescription />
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
      </Routes>
    </Provider>
  );
};

export default SignedInRoutes;
