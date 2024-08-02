import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../store";

interface UserStats {
  sweInterviewCount: number;
  systemDesignCount: number;
  readyForTier: string;
}

interface User extends State {
  id: string;
  candidateId: string;
  jobId: string;
  name: string;
  email: string;
  phoneNo: string;
  profilePic: string;
  targetCompany: string;
  targetLevel: string;
  role: string;
  yoe: number;
  stats: UserStats;
}

const initialState: User = {
  id: "",
  candidateId: "",
  jobId: "",
  name: "",
  email: "",
  phoneNo: "",
  profilePic: "",
  targetCompany: "",
  targetLevel: "",
  role: "",
  yoe: 0,
  stats: {
    sweInterviewCount: 0,
    systemDesignCount: 0,
    readyForTier: "",
  },
  stateName: "UserState",
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    updateClerkUserInfo: (
      state,
      action: PayloadAction<{
        id: string;
        name: string;
        email: string;
        phoneNo: string;
        profilePic: string;
      }>
    ) => {
      state.id = action.payload.id;
      state.name = action.payload.name;
      state.email = action.payload.email;
      state.phoneNo = action.payload.phoneNo;
      state.profilePic = action.payload.profilePic;
    },
    updateUser: (state, action: PayloadAction<User>) => {
      state.id = action.payload.id;
      state.name = action.payload.name;
      state.email = action.payload.email;
      state.phoneNo = action.payload.phoneNo;
      state.profilePic = action.payload.profilePic;
      state.targetCompany = action.payload.targetCompany;
      state.targetLevel = action.payload.targetCompany;
      state.role = action.payload.role;
      state.yoe = action.payload.yoe;
    },
    setUserId: (state, action: PayloadAction<string>) => {
      state.id = action.payload;
    },
    setCandidateId: (state, action: PayloadAction<string>) => {
      state.candidateId = action.payload;
    },
    setJobId: (state, action: PayloadAction<string>) => {
      state.jobId = action.payload;
    },
    // Additional reducers for updating specific user attributes can be added here
  },
});

export const {
  updateUser,
  setUserId,
  updateClerkUserInfo,
  setCandidateId,
  setJobId,
} = userSlice.actions;
export default userSlice.reducer;
