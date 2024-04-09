import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { State } from '../store';

interface UserStats {
  sweInterviewCount: number;
  systemDesignCount: number;
  readyForTier: string;
}

interface User extends State {
  id: string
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
  id: '',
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
  stateName: "UserState"
};


export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    //@ts-ignore
    updateUser: (state, action: PayloadAction<User>) => {
      state = action.payload;
    },
    setUserId: (state, action: PayloadAction<string>) => {
      state.id = action.payload;
    },
    // Additional reducers for updating specific user attributes can be added here
  },
});

export const { updateUser, setUserId } = userSlice.actions;
export default userSlice.reducer;