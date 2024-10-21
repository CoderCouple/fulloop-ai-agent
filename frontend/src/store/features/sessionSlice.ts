import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { InterviewTypes, Judge0Status } from "@src/Shared/const";
import { State } from "../store";
import { getUTCNow } from "@src/Shared/Utils";
import { INTERVIEW_STATUS } from "@src/Components/Candidate/Prescreen/Const";

export interface TimeSeriesData {
  codeAdditions: { [key: number]: string }; //Format is to store the addition as string against time as above
  codeDeletions: { [key: number]: string }; //Similar to additions but for deletions
  ctrlC: Array<number>;
  ctrlV: Array<number>;
  cursorPosition: { [key: number]: [number, number] };
}

export interface ActivityTimes {
  codingTime: number;
  debuggingTime: number;
  problemSolvingTime: number; // All in no. of seconds
  inactiveTimes: { [key: number]: number }; //Time intervals spent outside our tab
}

export interface ErrorsAndRunTimes {
  runTimes: Array<number>;
  errors: { [key: number]: string }; // error against time in seconds
}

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
  timeSeriesData: TimeSeriesData;
  errorsAndRunTimes: ErrorsAndRunTimes;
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

// Collection of all time recordings
export interface Timings {
  globalTime: number; // number of positive seconds since start of interview regardless of timer pause. Used in analytics
  totalTime: number;
  time: number; // number of seconds since interview started
  startTime: string;
  endInterviewTime: number;
  activityTimes: ActivityTimes;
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
  mode: string; // "Problem solving", "Coding", or "Debugging"
  code: Code;
  conversations: Message[];
  isVideoScreenSharingOn: boolean;
  timings: Timings;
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
  mode: "",
  code: {
    content: "",
    timeComplexity: "",
    spaceComplexity: "",
    input: "",
    output: "",
    standardError: "",
    errorMessage: "",
    compileErrorMessage: "",
    timeSeriesData: {
      codeAdditions: {},
      codeDeletions: {},
      ctrlC: [],
      ctrlV: [],
      cursorPosition: {},
    },
    errorsAndRunTimes: {
      runTimes: [],
      errors: {},
    },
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
  timings: {
    globalTime: 0,
    totalTime: 0,
    time: 0,
    startTime: getUTCNow(),
    endInterviewTime: -1,
    activityTimes: {
      codingTime: -1,
      debuggingTime: -1,
      problemSolvingTime: -1,
      inactiveTimes: {},
    },
  },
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
      state.timings.totalTime = state.timings.time;
    },
    setMode: (state, action: PayloadAction<string>) => {
      state.mode = action.payload;
    },
    updateTime: (state, action: PayloadAction<number>) => {
      state.timings.time = action.payload;
    },
    updateCodingTime: (state, action: PayloadAction<number>) => {
      state.timings.activityTimes.codingTime = action.payload;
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

    // Reducer to update gobal Time
    updateGlobalTime: (state) => {
      state.timings.globalTime = state.timings.globalTime + 1;
    },

    // Reducers for code addition logging
    updateCodeAdditions: (state, action: PayloadAction<string>) => {
      state.code.timeSeriesData.codeAdditions[state.timings.globalTime] =
        action.payload;
    },

    // Reducer for error logging 2
    updateErrorList: (state, action: PayloadAction<string>) => {
      state.code.errorsAndRunTimes.errors[state.timings.globalTime] =
        action.payload;
    },

    // Reducer for testcase logging
    updateTestcaseRunTimes: (state) => {
      state.code.errorsAndRunTimes.runTimes.push(state.timings.globalTime);
    },

    //Reducer for incremental code deletion logging
    updateCodeDeletions: (state, action: PayloadAction<string>) => {
      state.code.timeSeriesData.codeDeletions[state.timings.globalTime] =
        action.payload;
    },

    //Reducer for copy logging
    updateCtrlC: (state) => {
      state.code.timeSeriesData.ctrlC.push(state.timings.globalTime);
    },
    //Reducer for paste logging
    updateCtrlV: (state) => {
      state.code.timeSeriesData.ctrlV.push(state.timings.globalTime);
    },

    //Reducer to update inactive sessions
    updateInactiveTimes: (state, action: PayloadAction<[number, number]>) => {
      state.timings.activityTimes.inactiveTimes[action.payload[0]] =
        action.payload[1];
    },

    //Reducer to update cursor position
    updateCursorPosition: (state, action: PayloadAction<[number, number]>) => {
      state.code.timeSeriesData.cursorPosition[state.timings.globalTime] =
        action.payload;
    },

    //Reducer to update end interview time
    updateEndInterviewTime: (state) => {
      state.timings.endInterviewTime = state.timings.globalTime;
    },

    //Reducers for debugging and evaluation times
    updateDebuggingTime: (state) => {
      state.timings.activityTimes.debuggingTime = state.timings.globalTime;
    },
    updateProblemSolvingTime: (state) => {
      state.timings.activityTimes.problemSolvingTime = state.timings.globalTime;
      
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
  updateGlobalTime,
  updateCodeAdditions,
  updateErrorList,
  updateTestcaseRunTimes,
  updateCodeDeletions,
  updateCtrlC,
  updateCtrlV,
  updateInactiveTimes,
  updateCursorPosition,
  updateEndInterviewTime,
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
