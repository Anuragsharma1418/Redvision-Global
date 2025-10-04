import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  isLoggedIn: false,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    loginUser: (state, action) => {
      state.user = action.payload;
      state.isLoggedIn = true;
    },
    logoutUser: (state) => {
      state.user = null;
      state.isLoggedIn = false;
    },
    updateUserEmail: (state, action) => {
      if (state.user) state.user.email = action.payload;
    },
  },
});

export const { loginUser, logoutUser, updateUserEmail } = userSlice.actions;
export default userSlice.reducer;
