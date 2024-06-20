import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";
import InterviewStart from "../InterviewStartPage/InterviewStart";
//import ErrorMessage from "../InterviewStartPage/Error";
import { SetStateAction, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
// import Prescreen from "../Prescreen/Prescreen";
import QuestionScreen from "../Prescreen/QuestionScreen";
import { STEP } from "../Prescreen/PrescreenConst";

const SignedInRoutes = () => {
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
        
        <Route path="prescreen" element={<QuestionScreen setPage={function (): void {
          throw new Error("Function not implemented.");
        } } />} />
        {/* <Route path="prescreen" element={<Prescreen />} /> */}
      </Routes>
    </Provider>
  );
};

export default SignedInRoutes;
