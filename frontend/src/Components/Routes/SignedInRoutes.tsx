<<<<<<< HEAD
import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/Feedback/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";

const SignedInRoutes = () => {
  return (
    <Provider store={store}>
=======
import { BrowserRouter, Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/Feedback/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";

const SignedInRoutes = () => {
  return (
    <>
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
      <TopBar />
      <Routes>
        <Route path="/" element={<InterviewScreen />} />
        <Route path="feedback" element={<Feedback />} />
      </Routes>
<<<<<<< HEAD
    </Provider>
  );
};

export default SignedInRoutes;
=======
    </>
  );
};

export default SignedInRoutes
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
