import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";

const SignedInRoutes = () => {
  return (
    <Provider store={store}>
      <TopBar />
      <Routes>
        <Route path="/" element={<InterviewScreen />} />
        <Route path="feedback" element={<Feedback />} />
      </Routes>
    </Provider>
  );
};

export default SignedInRoutes;
