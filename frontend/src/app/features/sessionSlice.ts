import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Define a type for the code part of the session
interface Code {
    content: string;
    userComplexity: string;
    aiComplexity: string;
}

// Define a type for individual messages in the conversation
interface Message {
    value: string;
    type: string; // "Code" or "Text" or any other type you might have
    role: string; // "User", "Interviewer", "AI"
    time: string;
}

// Define a type for the session slice state
interface SessionState {
  recording: boolean;
  mode: string; // "Practice" or "Proctor"
  language: string;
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
  recording: false,
  mode: '',
  language: '',
  totalTime: 0,
  stage: '',
  time: 0,
  problemSolvingTime: 0,
  codingTime: 0,
  debuggingTime: 0,
  code: {
    content: '',
    userComplexity: '',
    aiComplexity: '',
  },
  conversations:  [{
    value: "Hi Peter",
    type: "text",
    role: "AI",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi",
    type: "text",
    role: "User",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi Peter Parker, is your task done?",
    type: "text",
    role: "AI",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value:
      "Hi, nice to be here, I am currentlyy doing my task, I will try to complete soon.",
    type: "text",
    role: "User",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi Peter",
    type: "text",
    role: "AI",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi",
    type: "text",
    role: "User",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi Peter Parker, is your task done?",
    type: "text",
    role: "AI",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value:
      "Hi, nice to be here, I am currentlyy doing my task, I will try to complete soon.",
    type: "text",
    role: "User",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi Peter",
    type: "text",
    role: "AI",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi",
    type: "text",
    role: "User",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value: "Hi Peter Parker, is your task done?",
    type: "text",
    role: "AI",
    time: (new Date()).toLocaleTimeString('en-US')
  },
  {
    value:
      "Hi, nice to be here, I am currentlyy doing my task, I will try to complete soon.",
    type: "text",
    role: "AI",
    time: (new Date()).toLocaleTimeString('en-US')
  },
],
}

export const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setRecording: (state, action: PayloadAction<boolean>) => {
      state.recording = action.payload;
    },
    setMode: (state, action: PayloadAction<string>) => {
      state.mode = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },
    setTotalTime: (state, action: PayloadAction<number>) => {
      state.totalTime = action.payload;
    },
    setStage: (state, action: PayloadAction<string>) => {
      state.stage = action.payload;
    },
    updateTime: (state, action: PayloadAction<number>) => {
      state.time = action.payload;
      //console.log("Update time in session slice:" + state.time)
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
    
    // Reducer to handle conversation messages
    addMessage: (state, action: PayloadAction<Message>) => {
        //console.log(action.payload)
        state.conversations.push(action.payload);
    },
  },
});

// Export the action creators
export const { 
  setRecording, 
  setMode, 
  setLanguage, 
  setTotalTime, 
  setStage, 
  updateTime,
  updateProblemSolvingTime,
  updateCodingTime,
  updateDebuggingTime,
  updateCode,
  updateUserComplexity,
  updateAIComplexity,
  addMessage,
  // More action creators here
} = sessionSlice.actions;

// Export the reducer, to be used in the store configuration
export default sessionSlice.reducer;
