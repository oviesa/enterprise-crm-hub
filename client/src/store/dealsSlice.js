import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/client';

export const fetchDeals = createAsyncThunk('deals/fetch', () => api('/deals'));
export const addDeal = createAsyncThunk('deals/add', (d) => api('/deals', { method: 'POST', body: d }));
export const moveDeal = createAsyncThunk('deals/move', ({ id, stage }) => api(`/deals/${id}/stage`, { method: 'PATCH', body: { stage } }));

export default createSlice({
  name: 'deals',
  initialState: { items: [] },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDeals.fulfilled, (s, a) => { s.items = a.payload; })
     .addCase(addDeal.fulfilled, (s, a) => { s.items.unshift(a.payload); })
     // optimistic: move card immediately, server confirms after
     .addCase(moveDeal.pending, (s, a) => { const d = s.items.find((x) => x.id === a.meta.arg.id); if (d) d.stage = a.meta.arg.stage; })
     .addCase(moveDeal.rejected, () => {});
  },
}).reducer;
