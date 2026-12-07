import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "./api";

export interface AuthState {
  ready: boolean;
  token: string | null;
  user: User | null;
}

const initialState: AuthState = {
  ready: false,
  token: null,
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.ready = true;
    },
    signedOut(state) {
      state.token = null;
      state.user = null;
      state.ready = true;
    },
  },
});

export const { signedIn, signedOut } = authSlice.actions;
export default authSlice.reducer;
