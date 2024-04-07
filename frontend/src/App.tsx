import { BrowserRouter } from "react-router-dom";
import "./App.css";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  useAuth,
} from "@clerk/clerk-react";
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import SignedInRoutes from "./Components/Routes/SignedInRoutes";
import { useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithCustomToken } from "firebase/auth";

//const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const PUBLISHABLE_KEY =
  "***REMOVED***";

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

// const firebaseConfig = {};

// initializeApp(firebaseConfig); // firebase config

function App() {
  return (
    <BrowserRouter>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
        <SignedIn>
          <SignedInRoutes />
        </SignedIn>
        <SignedOut>
          <SignedOutRoutes />
        </SignedOut>
      </ClerkProvider>
    </BrowserRouter>
  );
}

export default App;
