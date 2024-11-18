import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { InterviewTypes, Judge0Status } from "@src/Shared/const";
import { State } from "../store";
import { getUTCNow } from "@src/Shared/Utils";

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
  noOfRuns: number;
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
  interviewCode: string;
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
}

// Define the initial state using that type
const initialState: SessionState = {
  id: "",
  interviewCode: "",
  interviewType: null,
  stateName: "SessionState",
  userName: "",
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
    noOfRuns: 0
  },
  conversations: [
    {
      value:
        //"Hello! I'm Pi. I specialize in technical interviews. With years of experience in software development and interviewing, I'm here today to conduct a mock interview session with you. Let's get started and tackle the challenge together! Let me know when you are ready.",
         "<p>Given an array of integers <code>nums</code>&nbsp;and an integer <code>target</code>, return <em>indices of the two numbers such that they add up to <code>target</code></em>.</p>\n\n<p>You may assume that each input would have <strong><em>exactly</em> one solution</strong>, and you may not use the <em>same</em> element twice.</p>\n\n<p>You can return the answer in any order.</p>\n\n<p>&nbsp;</p>\n<p><strong class=\"example\">Example 1:</strong></p>\n\n<pre>\n<strong>Input:</strong> nums = [2,7,11,15], target = 9\n<strong>Output:</strong> [0,1]\n<strong>Explanation:</strong> Because nums[0] + nums[1] == 9, we return [0, 1].\n</pre>\n\n<p><strong class=\"example\">Example 2:</strong></p>\n\n<pre>\n<strong>Input:</strong> nums = [3,2,4], target = 6\n<strong>Output:</strong> [1,2]\n</pre>\n\n<p><strong class=\"example\">Example 3:</strong></p>\n\n<pre>\n<strong>Input:</strong> nums = [3,3], target = 6\n<strong>Output:</strong> [0,1]\n</pre>\n\n<p>&nbsp;</p>\n<p><strong>Constraints:</strong></p>\n\n<ul>\n\t<li><code>2 &lt;= nums.length &lt;= 10<sup>4</sup></code></li>\n\t<li><code>-10<sup>9</sup> &lt;= nums[i] &lt;= 10<sup>9</sup></code></li>\n\t<li><code>-10<sup>9</sup> &lt;= target &lt;= 10<sup>9</sup></code></li>\n\t<li><strong>Only one valid answer exists.</strong></li>\n</ul>\n\n<p>&nbsp;</p>\n<strong>Follow-up:&nbsp;</strong>Can you come up with an algorithm that is less than <code>O(n<sup>2</sup>)</code><font face=\"monospace\">&nbsp;</font>time complexity?",
        type: "text",
      role: "assistant",
      time: getUTCNow(),
    },
  ],
};

export const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    setInterviewCodeInSlice: (state, action: PayloadAction<string>) => {
      state.interviewCode = action.payload;
    },
    setSessionId: (state, action: PayloadAction<string>) => {
      state.id = action.payload;
    },
    setInterviewMode: (state, action: PayloadAction<string>) => {
      state.interviewMode = action.payload;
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
    addNumberOfRuns: (
      state
    ) => {
      state.code.noOfRuns = state.code.noOfRuns +1;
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
  updateProblemSolvingTime,
  updateCodingTime,
  updateDebuggingTime,
  updateCode,
  addNumberOfRuns,
  updateInput,
  updateOutput,
  updateError,
  updateUserComplexity,
  updateAIComplexity,
  addMessage,
  updateInterviewType,
  setInterviewCodeInSlice,
  // More action creators here
} = sessionSlice.actions;

// Export the reducer, to be used in the store configuration
export default sessionSlice.reducer;
