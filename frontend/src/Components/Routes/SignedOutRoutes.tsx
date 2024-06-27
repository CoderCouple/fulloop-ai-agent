import { SignIn, SignUp } from "@clerk/clerk-react";
import { Route, Routes } from "react-router-dom";
import LandingPage from "../LandingPage/LandingPage";
import SignInChoice from "../SignInChoice/SignInChoice";
<<<<<<< HEAD
  // @ts-ignore

import store from "@src/app/store";
  // @ts-ignore

import { Provider } from "react-redux";
=======

>>>>>>> 34132d97ba9ee4116445d986d00925ae698f69ee



const SignedOutRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="sign-in-choice"
          element={
            <SignInChoice />
          }
        />
        <Route
          path="sign-in"
          element={
            <div className="flex justify-center mt-8">
              <SignIn signUpUrl="/sign-up" />
            </div>
          }
        />
        <Route
          path="sign-up"
          element={
            <div className="flex justify-center mt-8">
              <SignUp signInUrl="/sign-in" />
            </div>
          }
        />
      </Routes>
    </>
  );
};

export default SignedOutRoutes;
