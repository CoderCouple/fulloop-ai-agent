import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../store";

export interface UserTypeState extends State {
  userType: string | null;
}

const initialState: UserTypeState = {
  userType: null,
  stateName: "UserTypeState",
};

export const userTypeSlice = createSlice({
  name: "userType",
  initialState,
  reducers: {
    setUserType: (state, action: PayloadAction<string>) => {
      state.userType = action.payload;
    },
  },
});

export const { setUserType } = userTypeSlice.actions;
export default userTypeSlice.reducer;
