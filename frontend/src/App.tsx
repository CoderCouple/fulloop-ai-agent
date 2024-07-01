import { BrowserRouter } from "react-router-dom";
import "./App.css";
import {
  ClerkProvider,
  ClerkLoaded,
  SignedIn,
  SignedOut,
} from "@clerk/clerk-react";
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import CandidateSignedInRoutes from "./Components/Routes/CandidateSignedInRoutes";

import store from "@src/app/store";
import { Provider } from "react-redux";
import ClientSignedInRoutes from "./Components/Routes/ClientSignedInRoutes";
import b2bStore from "./client/b2bStore";

//const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const PUBLISHABLE_KEY = import.meta.env.VITE_PUBLISHABLE_KEY as string;
// const DOMAIN = import.meta.env.VITE_CLERK_DOMAIN as string;
// const IS_SATELLITE =
//   (import.meta.env.VITE_CLERK_IS_SATELLITE as string) === "true";
// const SIGNIN_URL = import.meta.env.VITE_CLERK_SIGNIN_URL as string;
if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

// const firebaseConfig = {};

// initializeApp(firebaseConfig); // firebase config

function App() {
  const storedUserType = localStorage.getItem("userType");
  console.log(storedUserType);
  if (storedUserType === "candidate") {
    return (
      <BrowserRouter>
        <ClerkProvider
          publishableKey={PUBLISHABLE_KEY}
          // isSatellite={IS_SATELLITE}
          // domain={DOMAIN}
          // signInUrl={SIGNIN_URL}
        >
          <ClerkLoaded>
            <Provider store={store}>
              <SignedIn>
                <CandidateSignedInRoutes />
              </SignedIn>
              <SignedOut>
                <SignedOutRoutes />
              </SignedOut>
            </Provider>
          </ClerkLoaded>
        </ClerkProvider>
      </BrowserRouter>
    );
  } else {
    return (
      <BrowserRouter>
        <ClerkProvider
          publishableKey={PUBLISHABLE_KEY}
          // isSatellite={IS_SATELLITE}
          // domain={DOMAIN}
          // signInUrl={SIGNIN_URL}
        >
          <ClerkLoaded>
            <Provider store={b2bStore}>
              <SignedIn>
                <ClientSignedInRoutes />
              </SignedIn>
              <SignedOut>
                <SignedOutRoutes />
              </SignedOut>
            </Provider>
          </ClerkLoaded>
        </ClerkProvider>
      </BrowserRouter>
    );
  }
}

export default App;
