import { Route, Routes } from "react-router-dom";
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/FeedbackScreen/Feedback";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
  // @ts-ignore

import store, { IRootState } from "@src/app/store";
  // @ts-ignore

import { Provider, useSelector, useDispatch } from "react-redux";
import { setUserType } from "@src/app/features/userTypeSlice";
// @ts-ignore

import InterviewStart from "../InterviewStartPage/InterviewStart";
//import ErrorMessage from "../InterviewStartPage/Error";
import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
  // @ts-ignore

import Prescreen from "../Prescreen/Prescreen";
import JobDescription from "../Dashboard/JobDescription";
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
    <>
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
        /> */}


      </Routes>
    </>
  );
};

export default SignedInRoutes;
