export const API_BASE_URL = "https://judge0-ce.p.rapidapi.com";
export const RAPIDAPI_KEY = import.meta.env.VITE_JUDGE0_KEY;
export const RAPIDAPI_HOST = "judge0-ce.p.rapidapi.com";
export const CONTENT_TYPE = "application/json";

export const MAX_SCREEN_LIMIT_FOR_INTERVIEWS = 1280;
export const CODING_INTRO_VIDEO_ID = "eUmPAPtzdOw";
export const PRESCREENING_INTRO_VIDEO_ID = "zCouUNnFL-k";

export enum InterviewStatusMessage {
  INVALID_INTERVIEW_CODE = "Invalid Code",
  INTERVIEW_ENDED = "Interview Ended",
}
