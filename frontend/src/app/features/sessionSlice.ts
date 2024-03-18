import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Judge0Status } from "@src/Shared/const";

// Define a type for the code part of the session
export interface Code {
  content: string;
  userComplexity: string;
  aiComplexity: string;
  input: string | null;
  output: string | null;
  standardError: string | null;
  errorMessage?: string;
  statusId?: Judge0Status;
}

// Define a type for individual messages in the conversation
interface Message {
  value: any;
  type: string; // "Code" or "Text" or any other type you might have
  role: string; // "User", "Interviewer", "AI"
  time: string;
}

// Define an interface for the language items
export interface Language {
  name: string;
  id: number;
  version: string;
  href: string;
}

// Define a type for the session slice state
interface SessionState {
  userName: String;
  recording: boolean;
  mode: string; // "Practice" or "Proctor"
  language: Language;
  token: String;
  totalTime: number;
  stage: string; // "Problem solving", "Coding", or "Debugging"
  time: number; // number of seconds since interview started
  problemSolvingTime: number; // time spent in seconds
  codingTime: number; // time spent in seconds
  debuggingTime: number; // time spent in seconds
  code: Code;
  conversations: Message[];
}

// Define the initial state using that type
const initialState: SessionState = {
  userName: "",
  recording: false,
  mode: "",
  language: {
    name: "Javascript",
    id: 93,
    version: "Node (18.15.0)",
    href: "#",
  },
  token: "",
  totalTime: 0,
  stage: "",
  time: 0,
  problemSolvingTime: 0,
  codingTime: 0,
  debuggingTime: 0,
  code: {
    content: "",
    userComplexity: "",
    aiComplexity: "",
    input: "",
    output: "",
    standardError: "",
    errorMessage: "",
  },
  conversations: [
    {
      value:
        "Hello! I'm a your Preptor, specializing in technical interviews. With years of experience in software development and interviewing, I'm here today to conduct a mock interview session with you. Let's get started and tackle the challenge together! Let me know when you are ready.",
      type: "text",
      role: "AI",
      time: new Date().toLocaleTimeString("en-US"),
    },
  ],
};

export const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    setRecording: (state, action: PayloadAction<boolean>) => {
      state.recording = action.payload;
    },
    setMode: (state, action: PayloadAction<string>) => {
      state.mode = action.payload;
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    setTotalTime: (state, action: PayloadAction<number>) => {
      state.totalTime = action.payload;
    },
    setStage: (state, action: PayloadAction<string>) => {
      state.stage = action.payload;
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
      state.code.content = action.payload;
    },
    updateUserComplexity: (state, action: PayloadAction<string>) => {
      state.code.userComplexity = action.payload;
    },
    updateAIComplexity: (state, action: PayloadAction<string>) => {
      state.code.aiComplexity = action.payload;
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
      }>
    ) => {
      state.code.standardError = action.payload.standardError;
      state.code.errorMessage = action.payload.errorMessage;
      state.code.statusId = action.payload.statusId;
    },

    // Reducer to handle conversation messages
    addMessage: (state, action: PayloadAction<Message>) => {
      state.conversations.push(action.payload);
    },
  },
});

// Export the action creators
export const {
  setRecording,
  setMode,
  setLanguage,
  setToken,
  setTotalTime,
  setStage,
  updateTime,
  updateProblemSolvingTime,
  updateCodingTime,
  updateDebuggingTime,
  updateCode,
  updateInput,
  updateOutput,
  updateError,
  updateUserComplexity,
  updateAIComplexity,
  addMessage,
  // More action creators here
} = sessionSlice.actions;

// Export the reducer, to be used in the store configuration
export default sessionSlice.reducer;
