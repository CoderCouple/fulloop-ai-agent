<<<<<<< HEAD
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
=======
import { Route, Routes } from "react-router-dom";
>>>>>>> aabd2dd (additional_changes)
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/Feedback/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";

const SignedInRoutes = () => {
  return (
<<<<<<< HEAD
    <>
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
=======
    <Provider store={store}>
>>>>>>> aabd2dd (additional_changes)
      <TopBar />
      <Routes>
        <Route path="/" element={<InterviewScreen />} />
        <Route path="feedback" element={<Feedback />} />
      </Routes>
<<<<<<< HEAD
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
=======
    </Provider>
  );
};

export default SignedInRoutes;
>>>>>>> aabd2dd (additional_changes)
