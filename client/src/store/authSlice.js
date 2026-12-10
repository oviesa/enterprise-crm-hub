import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/client';

export const login = createAsyncThunk('auth/login', async (creds) => {
  const data = await api('/auth/login', { method: 'POST', body: creds });
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data.user;
});

const slice = createSlice({
  name: 'auth',
  initialState: { user: JSON.parse(localStorage.getItem('user') || 'null'), error: null },
  reducers: {
    logout(state) { state.user = null; localStorage.clear(); },
  },
  extraReducers: (b) => {
    b.addCase(login.fulfilled, (s, a) => { s.user = a.payload; s.error = null; })
     .addCase(login.rejected, (s, a) => { s.error = a.error.message; });
  },
});
export const { logout } = slice.actions;
export default slice.reducer;
