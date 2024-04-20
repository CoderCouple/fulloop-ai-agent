import { db } from "../Firebase.ts";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { Event } from "../model/Session.ts"

export async function logEvents(event: Event, sessionId: string) {
  try {
    const sessionDocRef = doc(db, "Sessions", sessionId);
    await updateDoc(sessionDocRef, { events: arrayUnion(event) });
    //console.log(`SessionId: ${sessionId} and Event : ${JSON.stringify(event, null, 2)}`)
  } catch (error) {
    console.error("Failed to log event:", error);
  }
}
