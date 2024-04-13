import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";
import InterviewStart from "../InterviewStartPage/InterviewStart";

const SignedInRoutes = () => {
  return (
    <Provider store={store}>
      <Routes>
        <Route path="/" element={<InterviewStart />} />
        <Route
          path="/interview"
          element={
            <>
              <TopBar />
              <InterviewScreen />
            </>
          }
        />
        <Route
          path="feedback"
          element={
            <>
              <TopBar />
              <Feedback />
            </>
          }
        />
      </Routes>
    </Provider>
  );
};

export default SignedInRoutes;
