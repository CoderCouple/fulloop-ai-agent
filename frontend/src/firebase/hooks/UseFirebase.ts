// hooks/useFirebase.ts
import { useUser, useAuth, useSession } from "@clerk/clerk-react";
import { useSelector } from "react-redux";
import { IRootState } from "@src/app/store";
import {
  createSession,
  storeReduxState,
  updateMode,
  updateSessionEndTime,
} from "../service/SessionService";
import { readCollectionFromFirestore } from "../service/FirebaseService";
import { addNewUser, createUserObject } from "../service/UserService";
import { getAuth, signInWithCustomToken } from "firebase/auth";
// import { setSessionId } from "@src/app/features/sessionSlice.ts";
// import { setUserId } from "@src/app/features/userSlice.ts";
import { app } from "../Firebase.ts";
import { logEvents } from "../service/TelemetryService.ts";
import { Event, Mode } from "../model/Session.ts";

const useFirebase = () => {
  const clerkUser = useUser(); // Clerk user hook
  const { getToken } = useAuth(); // Clerk authentication hook
  const { isSignedIn, session, isLoaded } = useSession(); // Clerk session hook

  const auth = getAuth(app); // Firebase authentication instance

  //const dispatch = useDispatch();
  const sessionState = useSelector((state: IRootState) => state.session);
  const questionState = useSelector((state: IRootState) => state.question);
  const feedbackState = useSelector((state: IRootState) => state.feedback);
  const solutionState = useSelector((state: IRootState) => state.solution);
  const userState = useSelector((state: IRootState) => state.user);

  // Example function to initialize a new session
  const initiateSession = async () => {
    if (clerkUser && isSignedIn && isLoaded) {
      const sessionId = await createSession(clerkUser.user?.id!, session.id);
      console.log("Session created with ID:", sessionId);
    }
  };

  // Example function to fetch all documents from a Firestore collection
  const fetchDocuments = async (collectionName: string) => {
    const documents = await readCollectionFromFirestore(collectionName);
    console.log("Fetched documents:", documents);
  };

  // Example function to add a new user
  const registerNewUser = async () => {
    if (clerkUser) {
      const userObj = createUserObject(clerkUser.user);
      await addNewUser(userObj);
      //console.log("New user registered");
    }
  };

  const endSession = () => {
    if (session?.id) {
      updateSessionEndTime(session.id);
      //console.log("Session end time updated");

      const endSessionEvent = {
        name: "SessionEnded",
        type: "SESSION_EVENT",
        details: "The session has ended.",
        timestamp: new Date().toISOString(),
      };

      handleEventLogging(endSessionEvent, session.id);
    }
  };

  const updatSessionMode = (mode: Mode, sessionId: string = session?.id!) => {
    if (session?.id) {
      updateMode(sessionId, mode);
      //console.log(`Session mode updated to ${mode.name}`);

      const modeChangeEvent = {
        name: "ModeChange",
        type: "MODE_CHANGE",
        details: `Session mode changed to ${mode.name}.`,
        timestamp: new Date().toISOString(),
      };

      handleEventLogging(modeChangeEvent, session.id);
    }
  };

  // Example function to handle an event logging action
  const handleEventLogging = (
    eventData: Event,
    sessionId: string = session?.id!
  ) => {
    try {
      logEvents(eventData, sessionId);
      //console.log("Event logged successfully");
    } catch (error) {
      console.error("Error while logging event:", error);
    }
  };

  const saveState = () => {
    if (isLoaded && isSignedIn) {
      getToken({ template: "integration_firebase" })
        .then((firebaseToken: any) => {
          if (firebaseToken) {
            signInWithCustomToken(auth, firebaseToken)
              .then(() => {
                //Create Session
                //createSession(clerkUser.user?.id!,session?.id!);

                //Create User
                //const userObj = createUserObject(clerkUser.user);
                //addNewUser(userObj);

                // Store various states in Redux
                storeReduxState(sessionState, clerkUser.user?.id!, session.id);
                storeReduxState(feedbackState, clerkUser.user?.id!, session.id);
                storeReduxState(questionState, clerkUser.user?.id!, session.id);
                storeReduxState(userState, clerkUser.user?.id!, session.id);
                storeReduxState(solutionState, clerkUser.user?.id!, session.id);

                // Dispatch Redux actions if needed, assumed to be done elsewhere
                // dispatch(setSessionId(session.id));
                // dispatch(setUserId(clerkUser.user?.id!));
              })
              .catch((error: any) =>
                console.error("Firebase signInWithCustomToken failed:", error)
              );
          }
        })
        .catch((error: any) =>
          console.error("Error getting Firebase token:", error)
        );
    }
  };

  return {
    initiateSession,
    fetchDocuments,
    registerNewUser,
    saveState,
    handleEventLogging,
    endSession,
    updatSessionMode,
  };
};

export default useFirebase;
