export enum Judge0Status {
  TIME_LIMIT_EXCEEDED = 5,
  ACCEPTED = 3,
}

export enum PATHS {
  INTERVIEW_START = "/",
  HOME = "/interview",
  FEEDBACK = "/feedback",
  QUESTION = "/prescreen",
  SIGN_IN_CHOICE = "/sign-in-choice",
  CLIENT_HOME = "/",
  INDIVIDUAL_CANDIDATE_PAGE = "/candidate-page",
  CANDIDATES_SUMMARY = "/candidates-summary",
  PRESCREEN_INTERVIEW = "/prescreen-interview",
  PRIVACY_POLICY = "/privacy",
  TERMS_AND_CONDITIONS = "/tnc",
  CANDIDATE_SEARCH = "/candidate-search",
  CANDIDATE_PROFILE = "/candidate-profile",
}

export type StatusToProgress = {
  [key: string]: number;
};

export const Status_To_Progress: StatusToProgress = {
  ["strong_hire"]: 100,
  ["hire"]: 80,
  ["weak_hire"]: 60,
  ["potential_hire_future"]: 40,
  ["no_hire"]: 20,
  ["never_hire"]: 0,
};

export type StatusToText = {
  [key: string]: string;
};

export const Status_To_Text: StatusToText = {
  ["strong_hire"]: "Strong Hire",
  ["hire"]: "Hire",
  ["weak_hire"]: "Weak Hire",
  ["potential_hire_future"]: "Potential Hire Future",
  ["no_hire"]: "No Hire",
  ["never_hire"]: "Never Hire",
};

export const languagesMap = [
  { name: "Select your language...", id: 0, version: "" },
  { name: "Python", id: 92, version: "Python (3.11.2)" },
  { name: "C++", id: 54, version: "GCC (9.2.0)" },
  { name: "Java", id: 91, version: "JDK (17.0.6)" },
  { name: "Javascript", id: 93, version: "Node (18.15.0)" },
];

export enum InterviewTypes {
  CODING = "CODING_AI",
  SCREENING_INTERVIEW = "PRE_SCREENING_COLLAB",
}

export enum CANDIDATE_HOME_SCREEN_TABS {
  CODING = "Coding",
  SCREENING_INTERVIEW = "Prescreening",
  RESUME_REVIEW = "Resume",
  FEEDBACK = "Overall",
  CANDIDATE_PROFILE = "CANDIDATE_PROFILE",
}

export enum ENV_MODES {
  DEMO = "DEMO",
  DEV = "DEV",
  PRD = "PRD",
}

export enum AiAvatarNames {
  CHIP = "Chip",
  OLIVE = "Olive",
  DEFAULT = "Chip",
}

export enum AiVoices {
  NOVA = "nova",
  FABLE = "fable",
  DEFAULT = "fable",
}

export const aiAvatars = [
  {
    name: AiAvatarNames.CHIP,
    image: "/assets/Loopers/LooperChip.png",
    voice: AiVoices.FABLE,
  },
  {
    name: AiAvatarNames.OLIVE,
    image: "/assets/Loopers/LooperOlive.png",
    voice: AiVoices.NOVA,
  },
];

export enum EllipsisMenuOptions {
  RESUME_BULK_UPLOAD = "Resume Bulk Upload",
  JOB_APPLICATION_LINK = "Job Application Link",
}

const MODE = import.meta.env.VITE_MODE || "";
const isDevMode = MODE === ENV_MODES.DEV;
export const BACKEND_URL = isDevMode
  ? "https://api.fulloop.ai/v1"
  : "https://api.preptor.ai/v1";

export const CLIENT_ID = "client_fulloop";
export const DEFAULT_CLIENT_ID = "client_fulloop_default";