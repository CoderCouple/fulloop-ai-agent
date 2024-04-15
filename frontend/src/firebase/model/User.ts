export interface User {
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