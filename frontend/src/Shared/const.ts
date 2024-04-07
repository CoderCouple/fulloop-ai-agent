export enum Judge0Status {
  TIME_LIMIT_EXCEEDED = 5,
  ACCEPTED = 3,
}

export enum PATHS {
  HOME = "/",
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
  ["never_hire"]: 0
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
  ["never_hire"]: "Nver Hire"
};