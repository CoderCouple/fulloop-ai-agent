import { SignIn, SignUp } from "@clerk/clerk-react";
import { Route, Routes } from "react-router-dom";
import LandingPage from "../LandingPage/LandingPage";
import SignInChoice from "../SignInChoice/SignInChoice";
import store from "@src/app/store";
import { Provider } from "react-redux";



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
