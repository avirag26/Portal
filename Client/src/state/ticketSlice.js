import { createSlice } from '@reduxjs/toolkit';

const ticketSlice = createSlice({
  name: 'tickets',
  initialState: {
    list: [],
  },
  reducers: {
    setTickets: (state, action) => {
      state.list = action.payload;
    },
    addTicket: (state, action) => {
      state.list.unshift(action.payload);
    },
    updateTicket: (state, action) => {
      const updated = action.payload;
      state.list = state.list.map((t) => (t._id === updated._id ? updated : t));
    },
  },
});

export const { setTickets, addTicket, updateTicket } = ticketSlice.actions;
export default ticketSlice.reducer;
