import { db } from "../Firebase.ts";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export const validateCode = async (id: string) => {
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

    if (user) {
      return {
        message: "This code has already been used",
        isCodeValid: false,
      };
    }

    return { message: "This code is valid", isCodeValid: true };
  } catch (e) {
    //console.log(e);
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
