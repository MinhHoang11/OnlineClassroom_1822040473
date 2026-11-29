// Xác thực: người dùng đang đăng nhập + JWT (lưu localStorage để giữ phiên khi tải lại trang)
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authApi } from '../api';
import { getErrorMessage, getFieldErrors } from '../api/client';

const fail = (err) => ({ message: getErrorMessage(err), errors: getFieldErrors(err) });

export const login = createAsyncThunk('auth/login', async (body, { rejectWithValue }) => {
  try {
    return (await authApi.login(body)).data;
  } catch (err) {
    return rejectWithValue(fail(err));
  }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    return (await authApi.register(body)).data;
  } catch (err) {
    return rejectWithValue(fail(err));
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    return (await authApi.me()).data;
  } catch (err) {
    return rejectWithValue(fail(err));
  }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (body, { rejectWithValue }) => {
  try {
    return (await authApi.updateMe(body)).data;
  } catch (err) {
    return rejectWithValue(fail(err));
  }
});

const readToken = () => {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
};

const token = readToken();

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token, status: 'idle', initialized: !token },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.initialized = true;
    },
    setToken(state, { payload }) {
      state.token = payload;
    },
  },
  extraReducers: (builder) => {
    const signedIn = (state, { payload }) => {
      state.status = 'idle';
      state.token = payload.token;
      state.user = payload.user;
      state.initialized = true;
    };
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(login.fulfilled, signedIn)
      .addCase(login.rejected, (state) => {
        state.status = 'idle';
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(register.fulfilled, signedIn)
      .addCase(register.rejected, (state) => {
        state.status = 'idle';
      })
      .addCase(fetchMe.fulfilled, (state, { payload }) => {
        state.user = payload;
        state.initialized = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.initialized = true;
      })
      .addCase(updateProfile.fulfilled, (state, { payload }) => {
        state.user = payload;
      });
  },
});

export const { logout, setToken } = authSlice.actions;
export const selectUser = (state) => state.auth.user;
export default authSlice.reducer;
