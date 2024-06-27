import { BrowserRouter } from "react-router-dom";
import "./App.css";
import {
  ClerkProvider,
  ClerkLoaded,
  SignedIn,
  SignedOut,
} from "@clerk/clerk-react";
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import SignedInRoutes from "./Components/Routes/SignedInRoutes";
import store from "@src/app/store";
import { Provider } from "react-redux";
import b2bStore from "./app/B2B Redux/b2bStore";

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
  const selectedStore = storedUserType === "candidate" ? store : b2bStore;
  
  return (
    <BrowserRouter>
      <ClerkProvider
        publishableKey={PUBLISHABLE_KEY}
        // isSatellite={IS_SATELLITE}
        // domain={DOMAIN}
        // signInUrl={SIGNIN_URL}
      >
        <ClerkLoaded>
        <Provider store={selectedStore as any}>

          <SignedIn>
            <SignedInRoutes />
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

export default App;
