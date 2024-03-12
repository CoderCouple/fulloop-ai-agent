import { BrowserRouter } from "react-router-dom";
import "./App.css";
import { ClerkProvider, SignedIn, SignedOut } from "@clerk/clerk-react";
<<<<<<< HEAD
<<<<<<< HEAD
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import SignedInRoutes from "./Components/Routes/SignedInRoutes";
=======
import TopBar from "@src/Components/Navigation/TopBar";
import Feedback from "@src/Components/Feedback/Feedback";
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import InterviewScreen from "@src/Components/InterviewScreen/InterviewScreen";
import store from "./app/store";
import { Provider } from "react-redux";
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
=======
import SignedOutRoutes from "@src/Components/Routes/SignedOutRoutes";
import SignedInRoutes from "./Components/Routes/SignedInRoutes";
>>>>>>> aabd2dd (additional_changes)

//const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const PUBLISHABLE_KEY =
  "***REMOVED***";

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

function App() {
  return (
    <BrowserRouter>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
        <SignedIn>
<<<<<<< HEAD
<<<<<<< HEAD
         <SignedInRoutes/>
=======
          <Provider store={store}>
            <TopBar />
            <Routes>
              <Route path="/" element={<InterviewScreen />} />
              <Route path="feedback" element={<Feedback />} />
            </Routes>
          </Provider>
>>>>>>> 925b7df (Redux in code editor, timer and chat window)
=======
         <SignedInRoutes/>
>>>>>>> aabd2dd (additional_changes)
        </SignedIn>
        <SignedOut>
          <SignedOutRoutes />
        </SignedOut>
      </ClerkProvider>
    </BrowserRouter>
  );
}

export default App;
