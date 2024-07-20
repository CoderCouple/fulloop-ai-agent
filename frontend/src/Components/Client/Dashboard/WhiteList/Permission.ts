// src/permissions.ts
import { useUser } from "@clerk/clerk-react";
import {
  isEmailWhitelistedForResume,
  isEmailWhitelistedForPrescreen,
  isEmailWhitelistedForCoding,
  isEmailWhitelistedForOverall,
  isGodMode,
} from "./WhiteList";

export const useTabPermissions = () => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress || "";

  const canViewResume = isEmailWhitelistedForResume(email);
  const canViewPrescreen = isEmailWhitelistedForPrescreen(email);
  const canViewCoding = isEmailWhitelistedForCoding(email);
  const canViewOverall = isEmailWhitelistedForOverall(email);
  const isGodModeOn = isGodMode(email);

  return {
    canViewResume,
    canViewPrescreen,
    canViewCoding,
    canViewOverall,
    isGodModeOn,
  };
};
