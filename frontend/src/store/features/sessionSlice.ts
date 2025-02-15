import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { InterviewTypes, Judge0Status } from "@src/Shared/const";
import { State } from "../store";
import { getUTCNow } from "@src/Shared/Utils";
import { INTERVIEW_STATUS } from "@src/Components/Candidate/Prescreen/Const";


// Define a type for the code part of the session
export interface Code {
  content: string;
  timeComplexity: string;
  spaceComplexity: string;
  input: string | null;
  output: string | null;
  standardError: string | null;
  errorMessage?: string;
  statusId?: Judge0Status;
  compileErrorMessage?: string;
}

// Define a type for individual messages in the conversation
export interface Message {
  value: any;
  type: string; // "Code" or "Text" or any other type you might have
  role: string; // "user", "system", "assistant"
  time: string;
  summary?: string;
}

// Define an interface for the language items
export interface Language {
  name: string;
  id: number;
  version: string;
}

// Define a type for the session slice state
interface SessionState extends State {
  id: string;
  currentInterviewCode: string;
  codingInterviewCode: string;
  preScreeningInterviewCode: string;
  preScreeningInterviewStatus?: string;
  isResumeReviewed: boolean;
  isFeedbackAvailable?: boolean;
  codingInterviewStatus?: string;
  interviewType: InterviewTypes | null;
  userName: String;
  interviewMode: string; // "Practice" or "Proctor"
  language: Language;
  token: String;
  totalTime: number;
  mode: string; // "Problem solving", "Coding", or "Debugging"
  time: number; // number of seconds since interview started
  problemSolvingTime: number; // time spent in seconds
  codingTime: number; // time spent in seconds
  debuggingTime: number; // time spent in seconds
  code: Code;
  conversations: Message[];
  isVideoScreenSharingOn: boolean;
}

// Define the initial state using that type
const initialState: SessionState = {
  id: "",
  currentInterviewCode: "",
  codingInterviewCode: "",
  preScreeningInterviewCode: "",
  isResumeReviewed: false,
  interviewType: null,
  stateName: "SessionState",
  userName: "",
  preScreeningInterviewStatus: INTERVIEW_STATUS.UNSTARTED,
  codingInterviewStatus: INTERVIEW_STATUS.UNSTARTED,
  interviewMode: "",
  language: {
    name: "Select your language...",
    id: 0,
    version: "",
  },
  token: "",
  totalTime: 0,
  mode: "",
  time: 0,
  problemSolvingTime: 0,
  codingTime: 0,
  debuggingTime: 0,
  code: {
    content: "",
    timeComplexity: "",
    spaceComplexity: "",
    input: "",
    output: "",
    standardError: "",
    errorMessage: "",
    compileErrorMessage: "",
  },
  conversations: [
    {
      value:
        "Hello! I'm Pi. I specialize in technical interviews. With years of experience in software development and interviewing, I'm here today to conduct a mock interview session with you. Let's get started and tackle the challenge together! Let me know when you are ready.",
      type: "text",
      role: "assistant",
      time: getUTCNow(),
    },
  ],
  isVideoScreenSharingOn: true,
};

export const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    setIsVideoScreenSharingOn: (state, action: PayloadAction<boolean>) => {
      state.isVideoScreenSharingOn = action.payload;
    },
    setInterviewCodeInSlice: (state, action: PayloadAction<string>) => {
      state.currentInterviewCode = action.payload;
    },
    setCodingInterviewCode: (state, action: PayloadAction<string>) => {
      state.codingInterviewCode = action.payload;
    },
    setPreScreeningInterviewCode: (state, action: PayloadAction<string>) => {
      state.preScreeningInterviewCode = action.payload;
    },
    setSessionId: (state, action: PayloadAction<string>) => {
      state.id = action.payload;
    },
    setInterviewMode: (state, action: PayloadAction<string>) => {
      state.interviewMode = action.payload;
    },
    setPreScreeningInterviewStatus: (state, action: PayloadAction<string>) => {
      state.preScreeningInterviewStatus = action.payload;
    },
    setIsResumeReviewed: (state, action: PayloadAction<boolean>) => {
      state.isResumeReviewed = action.payload;
    },
    setIsFeedbackAvailable: (state, action: PayloadAction<boolean>) => {
      state.isFeedbackAvailable = action.payload;
    },
    setCodingInterviewStatus: (state, action: PayloadAction<string>) => {
      state.codingInterviewStatus = action.payload;
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    setTotalTime: (state) => {
      state.totalTime = state.time;
    },
    setMode: (state, action: PayloadAction<string>) => {
      state.mode = action.payload;
    },
    updateTime: (state, action: PayloadAction<number>) => {
      state.time = action.payload;
    },
    updateProblemSolvingTime: (state, action: PayloadAction<number>) => {
      state.problemSolvingTime = action.payload;
    },
    updateCodingTime: (state, action: PayloadAction<number>) => {
      state.codingTime = action.payload;
    },
    updateDebuggingTime: (state, action: PayloadAction<number>) => {
      state.debuggingTime = action.payload;
    },
    // Reducers for the "Code" part of the session
    updateCode: (state, action: PayloadAction<string>) => {
      //console.log(action.payload);
      state.code.content = action.payload;
    },
    updateUserComplexity: (state, action: PayloadAction<string>) => {
      state.code.timeComplexity = action.payload;
    },
    updateAIComplexity: (state, action: PayloadAction<string>) => {
      state.code.spaceComplexity = action.payload;
    },
    updateInput: (state, action: PayloadAction<string | null>) => {
      state.code.input = action.payload;
    },
    updateOutput: (
      state,
      action: PayloadAction<{ output: string | null; statusId: Judge0Status }>
    ) => {
      state.code.output = action.payload.output;
      state.code.statusId = action.payload.statusId;
    },
    updateError: (
      state,
      action: PayloadAction<{
        errorMessage: string;
        standardError: string;
        statusId: Judge0Status;
        compileErrorMessage: string;
      }>
    ) => {
      state.code.standardError = action.payload.standardError;
      state.code.errorMessage = action.payload.errorMessage;
      state.code.statusId = action.payload.statusId;
      state.code.compileErrorMessage = action.payload.compileErrorMessage;
    },

    // Reducer to handle conversation messages
    addMessage: (state, action: PayloadAction<Message>) => {
      state.conversations.push(action.payload);
    },
    updateInterviewType: (state, action: PayloadAction<InterviewTypes>) => {
      state.interviewType = action.payload;
    },
  },
});

// Export the action creators
export const {
  setInterviewMode,
  setLanguage,
  setToken,
  setTotalTime,
  setMode,
  setSessionId,
  updateTime,
  updateCodingTime,
  updateCode,
  updateInput,
  updateOutput,
  updateError,
  updateUserComplexity,
  updateAIComplexity,
  addMessage,
  updateInterviewType,
  setInterviewCodeInSlice,
  setIsVideoScreenSharingOn,
  updateDebuggingTime,
  updateProblemSolvingTime,
  setPreScreeningInterviewStatus,
  setCodingInterviewStatus,
  setCodingInterviewCode,
  setPreScreeningInterviewCode,
  setIsResumeReviewed,
  setIsFeedbackAvailable,
} = sessionSlice.actions;

export default sessionSlice.reducer;