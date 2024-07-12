const PREPTO_EMAIL_REGEX = /@prepto\.com$/;
const EBAY_EMAIL_REGEX = /@ebay\.com$/;

export const clientWhitelistResume: string[] = [
  "client1@example.com",
  "client2@example.com", // Add other client emails
];

export const clientWhitelistPrescreen: string[] = [
  // Add emails specific to Prescreening
];

export const clientWhitelistCoding: string[] = [
  // Add emails specific to Coding
];

export const clientWhitelistOverall: string[] = [
  // Add emails specific to Overall
];

export const isEmailWhitelistedForResume = (email: string): boolean => {
  return (
    clientWhitelistResume.includes(email) || PREPTO_EMAIL_REGEX.test(email) || EBAY_EMAIL_REGEX.test(email)
  );
};

export const isEmailWhitelistedForPrescreen = (email: string): boolean => {
  return (
    clientWhitelistPrescreen.includes(email) || PREPTO_EMAIL_REGEX.test(email)
  );
};

export const isEmailWhitelistedForCoding = (email: string): boolean => {
  return (
    clientWhitelistCoding.includes(email) || PREPTO_EMAIL_REGEX.test(email)
  );
};

export const isEmailWhitelistedForOverall = (email: string): boolean => {
  return (
    clientWhitelistOverall.includes(email) || PREPTO_EMAIL_REGEX.test(email)
  );
};
