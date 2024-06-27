import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store, { IRootState } from "@src/app/store";
import { Provider, useSelector, useDispatch } from "react-redux";
import { setUserType } from "@src/app/features/userTypeSlice";
// @ts-ignore

import InterviewStart from "../InterviewStartPage/InterviewStart";
//import ErrorMessage from "../InterviewStartPage/Error";
// @ts-ignore
import { SetStateAction, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
// import Prescreen from "../Prescreen/Prescreen";
// @ts-ignore

import QuestionScreen from "../Prescreen/QuestionScreen";
// @ts-ignore

import { STEP } from "../Prescreen/PrescreenConst";
import JobDescription from "../Dashboard/JobDescription";
import Prescreen from "../Prescreen/Prescreen";
// import Prescreen from "../Prescreen/Prescreen";

const SignedInRoutes = () => {
  const { signOut } = useAuth();
  const dispatch = useDispatch();
  const userType = useSelector((state: IRootState) => state.userType.userType);
  console.log(userType);

  useEffect(() => {
    const storedUserType = localStorage.getItem("userType");
    if (storedUserType) {
      dispatch(setUserType(storedUserType));
    }
    window.onpopstate = () => {
      signOut();
      window.location.assign("/");
    };
  }, []);
  return (
    <Provider store={store}>
      {userType === "candidate" && <TopBar />}
      <Routes>
        {userType === "candidate" && (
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
        )}
        {userType === "client" && (
          <>
            <Route
              path="/"
              element={
                <>
                  <JobDescription />
                </>
              }
            />
          </>
        )}

        {/* <Route
          path="/"
          element={
            <>
              <InterviewStart />
            <> */}
        {/* <InterviewStart /> */}
        {/* <JobDescription /> */}
        {/* <ErrorMessage open={true} /> */}
        {/* </>
          }
        />
        <Route
          path="/interview"
          element={
            <>
              <InterviewScreen />
              <ErrorMessage open={true} /> */}
        {/* </> */}
        {/* }
        />
        <Route
          path="feedback"
          element={
            <>
              <Feedback /> */}
        {/* <ErrorMessage open={true} /> */}
        {/* </>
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
