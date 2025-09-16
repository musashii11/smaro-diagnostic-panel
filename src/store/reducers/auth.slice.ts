import {createSlice} from "@reduxjs/toolkit";
import {removeApiToken} from "@/storage/storage";

interface AuthUser {
  client_name: string;
  branch_name: string;
  client_branch_id: number;
  client_id: number;
  email: string;
  estatus: number;
  id: number;
  username: string;
  inserted_by: number;
  inserted_time: string;
  mobile: string;
  module_access: string;
  name: string;
  password: string;
  profile_path: string;
  role_id: number;
  updated_by: number;
  updated_time: string;
  branch_type: string;
}

const user: AuthUser = {
  username: "",
  client_branch_id: 0,
  client_id: 0,
  client_name: "",
  branch_name: "",
  email: "",
  estatus: 0,
  id: 0,
  inserted_by: 0,
  inserted_time: "",
  mobile: "",
  module_access: "",
  name: "",
  password: "",
  profile_path: "",
  role_id: 0,
  updated_by: 0,
  updated_time: "",
  branch_type: "",
};

const initialState = {
  token: "",
  user: user,
  expiresIn: "",
};
const authSlice = createSlice({
  name: "auth",
  initialState: initialState,
  reducers: {
    setAuth: (state, action) => {
      Object.assign(state, action.payload);
    },
    logOut: state => {
      removeApiToken();
      state.token = initialState.token;
      state.user = initialState.user;
      state.expiresIn = initialState.expiresIn;
    },
  },
});

export const {setAuth, logOut} = authSlice.actions;

export default authSlice.reducer;
