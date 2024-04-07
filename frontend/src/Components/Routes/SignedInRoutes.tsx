import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "@src/app/store";
import { Provider } from "react-redux";
import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { getAuth, signInWithCustomToken } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { firebaseConfig } from "../../../firebase.config";

const app = initializeApp(firebaseConfig); // firebase config
const analytics = getAnalytics(app);

const SignedInRoutes = () => {
  const { getToken } = useAuth();
  useEffect(() => {
    const signInWithClerk = async () => {
      const auth = getAuth();
      const token = await getToken({ template: "integration_firebase" });
      const userCredentials = await signInWithCustomToken(auth, token || "");
      console.log({ userCredentials });
    };

    signInWithClerk();
  }, []);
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
