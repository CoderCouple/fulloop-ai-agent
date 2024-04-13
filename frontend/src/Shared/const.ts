export enum Judge0Status {
  TIME_LIMIT_EXCEEDED = 5,
  ACCEPTED = 3,
}

export enum PATHS {
  INTERVIEW_START = "/",
  HOME = "/interview",
  FEEDBACK = "/feedback",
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
  { name: "Python", id: 92, version: "Python (3.11.2)", href: "#" },
  { name: "C++", id: 54, version: "GCC (9.2.0)", href: "#" },
  { name: "Java", id: 91, version: "JDK (17.0.6)", href: "#" },
  { name: "Javascript", id: 93, version: "Node (18.15.0)", href: "#" },
];

export enum InterviewTypes {
  MOCK_INTERVIEW = "MOCK INTERVIEW",
  PREPTO_INTERN_INTERVIEW = "PREPTO INTERN INTERVIEW",
}
