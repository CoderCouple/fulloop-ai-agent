import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserStats {
  sweInterviewCount: number;
  systemDesignCount: number;
  readyForTier: string;
}

interface User {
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

interface UserState {
  user: User;
}

const initialState: UserState = {
  user: {
    name: '',
    email: '',
    phoneNo: '',
    profilePic: '',
    targetCompany: '',
    targetLevel: '',
    role: '',
    yoe: 0,
    stats: {
      sweInterviewCount: 0,
      systemDesignCount: 0,
      readyForTier: '',
    },
  },
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    // Additional reducers for updating specific user attributes can be added here
  },
});

export const { updateUser } = userSlice.actions;
export default userSlice.reducer;