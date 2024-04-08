import { BrowserRouter } from "react-router-dom";
import "./App.css";
import { ClerkProvider, SignedIn, SignedOut } from "@clerk/clerk-react";
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import SignedInRoutes from "./Components/Routes/SignedInRoutes";

//const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const PUBLISHABLE_KEY = import.meta.env.VITE_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

// const firebaseConfig = {};

// initializeApp(firebaseConfig); // firebase config

function App() {
  console.log(import.meta.env.VITE_PUBLISHABLE_KEY);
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
