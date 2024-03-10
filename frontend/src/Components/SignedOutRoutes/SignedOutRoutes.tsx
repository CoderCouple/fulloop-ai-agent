import { SignIn, SignUp } from "@clerk/clerk-react";
import { Route, Routes } from "react-router-dom";
import LandingPage from "../LandingPage/LandingPage";

const SignedOutRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="sign-in" element={<SignIn signUpUrl="/sign-up" />} />
        <Route path="sign-up" element={<SignUp signInUrl="/sign-in" />} />
      </Routes>
    </>
  );
};

export default SignedOutRoutes;
