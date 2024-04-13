import { db } from "./Firebase";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  getDoc,
  updateDoc,
} from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import type { UserResource } from "@clerk/types";
import { ExtendedState, State } from "@src/app/store.ts";

interface Mode {
  isStarted: boolean;
  time: number; // Time in an appropriate unit (e.g., seconds, milliseconds)
}

interface Event {
  eventName: string;
  eventType: string;
  time: number; // Assuming time here refers to a timestamp or duration
}

interface Session {
  sessionId: string;
  userId: string;
  sessionStartTime: Date | string; // Firestore can store Date objects directly, but you might use a string depending on your use case
  sessionEndTime: Date | string;
  modes: {
    problemUnderstanding: Mode;
    problemSolving: Mode;
    coding: Mode;
    debugging: Mode;
    evaluating: Mode;
  };
  events: Event[];
}

function createDefaultSession(
  userId: string,
  sessionId: string = uuidv4()
): Session {
  const defaultMode: Mode = { isStarted: false, time: 0 };
  return {
    sessionId,
    userId,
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

/**
 * Adds a session to the 'sessions' collection in Firestore
 * @param sessionData The data of the session to be added
 */
const createSession = async (sessionData: Session) => {
  try {
    // Assuming sessionData includes a 'sessionId' property you want to use as the document ID
    if (!sessionData.sessionId) {
      throw new Error("Session ID is required");
    }

    // Create a reference to the document with the custom ID in the "Sessions" collection
    const sessionDocRef = doc(db, "Sessions", sessionData.sessionId);

    // Set the session document with the specified custom ID
    await setDoc(sessionDocRef, sessionData);

    console.log(
      "Session document written with custom ID: ",
      sessionData.sessionId
    );
    return sessionData.sessionId; // Return the custom document ID
  } catch (e) {
    console.error("Error setting session document: ", e);
    throw e; // Re-throw the error for handling by the caller
  }
};

interface User {
  userId?: string | null;
  userExternalId?: string | null;
  userFirstName?: string | null;
  userLastName?: string | null;
  userFullName?: string | null;
  userName?: string | null;
  userCreatedAt?: Date | null;
  userUpdatedAt?: Date | null;
  userPrimaryEmailAddress?: string | null;
  userPrimaryPhoneNumber?: string | null;
  userEmailVerified?: boolean | null;
  userPhoneNumberVerified?: boolean | null;
  userImageUrl?: string | null;
  userHasImage?: boolean | null;
}

const createUserObject = (clerkUser?: UserResource | null): User => {
  return {
    userId: clerkUser?.id ?? null,
    userExternalId: clerkUser?.externalId ?? null,
    userFirstName: clerkUser?.firstName ?? null,
    userLastName: clerkUser?.lastName ?? null,
    userFullName: clerkUser?.fullName ?? null,
    userName: clerkUser?.username ?? null,
    userCreatedAt: clerkUser?.createdAt ? new Date(clerkUser.createdAt) : null,
    userUpdatedAt: clerkUser?.updatedAt ? new Date(clerkUser.updatedAt) : null,
    userPrimaryEmailAddress:
      clerkUser?.emailAddresses.find(
        (email) => email.id === clerkUser.primaryEmailAddressId
      )?.emailAddress ?? null,
    userPrimaryPhoneNumber:
      clerkUser?.phoneNumbers.find(
        (phone) => phone.id === clerkUser.primaryPhoneNumberId
      )?.phoneNumber ?? null,
    userEmailVerified:
      clerkUser?.emailAddresses.some(
        (email) => email.verification?.status === "verified"
      ) ?? null,
    userPhoneNumberVerified:
      clerkUser?.phoneNumbers.some(
        (phone) => phone.verification?.status === "verified"
      ) ?? null,
    userImageUrl: clerkUser?.profileImageUrl ?? null,
    userHasImage: Boolean(clerkUser?.profileImageUrl) ?? null,
  };
};

async function addNewUser(user: User): Promise<void> {
  try {
    // Create a reference to the document with a custom ID in the "Users" collection
    const userDocRef = doc(db, "Users", user.userId!);

    // Set the user document with the specified custom ID
    await setDoc(userDocRef, user);

    console.log("User document written with custom ID: ", user.userId);
  } catch (e) {
    console.error("Error adding user document: ", e);
    throw e; // Re-throw the error for handling by the caller
  }
}

const readCollectionFromFirestore = async <T>(
  collectionName: string
): Promise<T[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const dataList: T[] = [];
    querySnapshot.forEach((doc) => {
      dataList.push({ id: doc.id, ...doc.data() } as T);
    });
    console.log(`${dataList.length} documents read from ${collectionName}`);
    return dataList;
  } catch (e) {
    console.error(`Error reading documents from ${collectionName}: `, e);
    throw e; // Re-throwing the error might be useful for caller functions to handle it
  }
};

const storeReduxState = async <T extends State>(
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

export {
  createSession,
  createDefaultSession,
  addNewUser,
  readCollectionFromFirestore,
  createUserObject,
  storeReduxState,
};

export const validateCode = async (id: string, user_id: string) => {
  try {
    const docRef = doc(db, "Codes", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return { message: "Please enter the correct code", isCodeValid: false };
    }

    const { expiryDate, user } = docSnap.data();

    const expiryDateObject = new Date(expiryDate);
    const currentDateObject = new Date();

    if (!expiryDate || currentDateObject > expiryDateObject) {
      return { message: "The current code has expired", isCodeValid: false };
    }

    if (user && user === user_id) {
      return { message: "This code has already been used", isCodeValid: false };
    }

    return { message: "This code is valid", isCodeValid: true };
  } catch (e) {
    console.log(e);
    return { message: "Oops! Something went wrong.", isCodeValid: false };
  }
};

export const applyCode = async (code: string, user_id: string) => {
  try {
    const codeDocRef = doc(db, "Codes", code);
    await updateDoc(codeDocRef, {
      user: user_id,
    });
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};
