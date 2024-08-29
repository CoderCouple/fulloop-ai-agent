// services/sessionService.ts
import { db } from "../Firebase";
import { getDoc, setDoc, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { Session, Mode } from "../model/Session";
import { ExtendedState, State } from "@src/store/store";
import { v4 as uuidv4 } from "uuid";

export function createDefaultSession(
  userId: string,
  sessionId: string
): Session {
  return {
    userId: userId,
    sessionId: sessionId,
    sessionStartTime: new Date().toISOString(), // Defaults to current time
    sessionEndTime: "", // No default end time
    modes: [], // Empty array by default
    events: [], // Empty array by default
  };
}

export async function createSession(userId: string, sessionId: string) {
  try {
    // Create a default session if no session ID is provided
    const uniqueSessionId = sessionId || uuidv4();
    const sessionData = createDefaultSession(userId, uniqueSessionId);
    const sessionDocRef = doc(db, "Sessions", sessionData.sessionId);

    // Check if the document already exists
    const docSnap = await getDoc(sessionDocRef);
    if (docSnap.exists()) {
      //console.log("Session already exists with ID:", sessionData.sessionId);
      return; // Optionally return existing document data or a message
    }

    // Document does not exist, create a new one
    await setDoc(sessionDocRef, sessionData);

    //console.log("Session document created with ID:", sessionData.sessionId);
  } catch (e) {
    console.error("Error accessing or setting session document: ", e);
    throw e; // Rethrow to handle the error outside this function if needed
  }
}

export async function updateMode(sessionId: string, mode: Mode) {
  try {
    const sessionDocRef = doc(db, "Sessions", sessionId);
    await updateDoc(sessionDocRef, { modes: arrayUnion(mode) });
    // console.log(
    //   `SessionId: ${sessionId} and Mode : ${JSON.stringify(mode, null, 2)}`
    // );
  } catch (error) {
    console.error("Failed to update mode:", error);
  }
}

export async function updateSessionEndTime(sessionId: string) {
  const sessionDocRef = doc(db, "Sessions", sessionId);

  // The new end time for the session
  const newEndTime = new Date().toISOString();

  try {
    await updateDoc(sessionDocRef, {
      sessionEndTime: newEndTime,
    });
    //console.log("Session updated with new end time");
  } catch (error) {
    console.error("Error updating session:", error);
  }
}

export const storeReduxState = async <T extends State>(
  state: T,
  userId: string,
  sessionId: string,
  _caller: string
): Promise<void> => {
  try {
    // Generate a document ID. Here, we're concatenating userId and sessionId, but you can choose your method
    const documentId = `${userId}_${sessionId}`;

    // Create a document reference including the custom ID in the dynamically selected Firestore collection
    const docRef = doc(db, state.stateName, documentId);

    // Compose an object that includes the original state data along with 'userId' and 'sessionId'
    const extendedState: ExtendedState<T> = {
      state, // Nest the entire state object
      userId,
      sessionId,
    };

    // console.log(`storeReduxState: ${JSON.stringify(state, null, 2)}`);
    // console.log(`storeReduxState: ${JSON.stringify(extendedState, null, 2)}`);
    // Use setDoc to store the extended state data at the specified document reference
    await setDoc(docRef, extendedState);

    // console.log(
    //   `Caller: ${caller}State stored in '${state.stateName}' collection with custom ID: `,
    //   documentId
    // );
  } catch (e) {
    console.error("Error setting document: ", e);
  }
};
