import { SignIn, SignUp } from "@clerk/clerk-react";
import { Route, Routes } from "react-router-dom";
import LandingPage from "../LandingPage/LandingPage";
import SignInChoice from "./SignInChoice/SignInChoice";
import RedesignedLandingPage from "../RedisgnedLandingPage/RedesignedLandingPage";
import PricingPage from "../RedisgnedLandingPage/PricingPage";
import { ENV_MODES } from "@src/Shared/const";
import CandidateApplicationForm from "../CandidateApplication/Pages/candidateApplicationForm";

const MODE = import.meta.env.VITE_MODE as string;

const SignedOutRoutes = () => {
  const isDevMode = MODE === ENV_MODES.DEV;

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={isDevMode ? <RedesignedLandingPage /> : <LandingPage />}
        />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="sign-in-choice" element={<SignInChoice />} />
        <Route
          path="candidate-application"
          element={<CandidateApplicationForm />}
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
