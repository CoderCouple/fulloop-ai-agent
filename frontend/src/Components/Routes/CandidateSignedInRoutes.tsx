import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";
import InterviewStart from "../InterviewStartPage/InterviewStart";
import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import Prescreen from "@src/candidate/Prescreen/pages/Prescreen";
// import Prescreen from "../Prescreen/Prescreen";

const CandidateSignedInRoutes = () => {
  const { signOut } = useAuth();

  const storedUserType = localStorage.getItem("userType");
  console.log(storedUserType);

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
                <InterviewStart />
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
        </>
        )
      </Routes>
    </Provider>
  );
};

export default CandidateSignedInRoutes;
