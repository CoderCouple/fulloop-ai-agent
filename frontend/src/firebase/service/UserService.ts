// services/sessionService.ts
import { db } from "../Firebase";
import { setDoc, doc } from "firebase/firestore";
import { User } from "../model/User"
import type { UserResource } from "@clerk/types";

export const createUserObject = (clerkUser?: UserResource | null): User => {
    return {
      userId: clerkUser?.id ?? null,
      userExternalId: clerkUser?.externalId ?? null,
      userFirstName: clerkUser?.firstName ?? null,
      userLastName: clerkUser?.lastName ?? null,
      userFullName: clerkUser?.fullName ?? null,
      userName: clerkUser?.username ?? null,
      userCreatedAt: clerkUser?.createdAt
        ? new Date(clerkUser.createdAt)
        : null,
      userUpdatedAt: clerkUser?.updatedAt
        ? new Date(clerkUser.updatedAt)
        : null,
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

  export async function addNewUser(user: User): Promise<void> {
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