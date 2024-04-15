// services/sessionService.ts
import { db } from "../Firebase";
import { getDoc, setDoc, doc, updateDoc } from "firebase/firestore";
import { Session, Mode } from "../model/Session";
import { ExtendedState, State } from "@src/app/store";
import { v4 as uuidv4 } from 'uuid';

export function createDefaultSession(
  userId: string,
  sessionId: string
): Session {
  const defaultMode: Mode = { isStarted: false, time: 0 };
  return {
    userId: userId,
    sessionId: sessionId,
    sessionStartTime: new Date().toISOString(), // Defaults to current time
    sessionEndTime: "", // No default end time
    modes: {
      problemUnderstanding: { ...defaultMode },
      problemSolving: { ...defaultMode },
      coding: { ...defaultMode },
      debugging: { ...defaultMode },
      evaluating: { ...defaultMode },
    },
    events: [], // Empty array by default
  };
}

export async function createSession(userId: string, sessionId: string) {
  try {
    // Create a default session if no session ID is provided
    const uniqueSessionId = sessionId || uuidv4();
    const sessionData = createDefaultSession(userId, uniqueSessionId)
    const sessionDocRef = doc(db, "Sessions", sessionData.sessionId);

    // Check if the document already exists
    const docSnap = await getDoc(sessionDocRef);
    if (docSnap.exists()) {
      console.log("Session already exists with ID:", sessionData.sessionId);
      return; // Optionally return existing document data or a message
    }

    // Document does not exist, create a new one
    await setDoc(sessionDocRef, sessionData);
    console.log("Session document created with ID:", sessionData.sessionId);
  } catch (e) {
    console.error("Error accessing or setting session document: ", e);
    throw e; // Rethrow to handle the error outside this function if needed
  }
}

export function updateSessionMode(
  sessionId: string,
  mode: string,
  update: Mode
) {
  try {
    const sessionDocRef = doc(db, "Sessions", sessionId);
    const modePath = `modes.${mode}`;
    updateDoc(sessionDocRef, {
      [`${modePath}.isStarted`]: update.isStarted,
      [`${modePath}.time`]: update.time,
    });
  } catch (error) {
    console.error("Failed to update session mode:", error);
  }
}

export const storeReduxState = async <T extends State>(
  state: T,
  userId: string,
  sessionId: string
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

    // Use setDoc to store the extended state data at the specified document reference
    await setDoc(docRef, extendedState);

    console.log(
      `State stored in '${state.stateName}' collection with custom ID: `,
      documentId
    );
  } catch (e) {
    console.error("Error setting document: ", e);
  }
};