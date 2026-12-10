import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/client';

export const fetchContacts = createAsyncThunk('contacts/fetch', ({ page = 1, q = '' } = {}) =>
  api(`/contacts?page=${page}&q=${encodeURIComponent(q)}`));
export const addContact = createAsyncThunk('contacts/add', (c) => api('/contacts', { method: 'POST', body: c }));
export const deleteContact = createAsyncThunk('contacts/delete', async (id) => { await api(`/contacts/${id}`, { method: 'DELETE' }); return id; });

export default createSlice({
  name: 'contacts',
  initialState: { items: [], total: 0, page: 1, limit: 25, loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchContacts.pending, (s) => { s.loading = true; })
     .addCase(fetchContacts.fulfilled, (s, { payload }) => { Object.assign(s, { items: payload.data, total: payload.total, page: payload.page, limit: payload.limit, loading: false }); })
     .addCase(fetchContacts.rejected, (s) => { s.loading = false; })
     .addCase(addContact.fulfilled, (s, a) => { s.items.unshift(a.payload); s.total += 1; })
     .addCase(deleteContact.fulfilled, (s, a) => { s.items = s.items.filter((c) => c.id !== a.payload); s.total -= 1; });
  },
}).reducer;
