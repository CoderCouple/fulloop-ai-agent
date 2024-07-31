import { BrowserRouter } from "react-router-dom";
import "./App.css";
import {
  ClerkProvider,
  ClerkLoaded,
  SignedIn,
  SignedOut,
} from "@clerk/clerk-react";
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import store from "./store/store";
import { Provider } from "react-redux";
import CandidateSignedInRoutes from "./Components/Candidate/CandidateSignedInRoutes";
import b2bStore from "./Components/Client/b2bStore";
import ClientSignedInRoutes from "./Components/Client/ClientSignedInRoutes";
import "@fontsource/poppins";

const PUBLISHABLE_KEY = import.meta.env.VITE_PUBLISHABLE_KEY as string;
if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

function App() {
  const storedUserType = localStorage.getItem("userType");
  console.log(storedUserType);
  if (storedUserType === "candidate") {
    return (
      <BrowserRouter>
        <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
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
