import { configureStore } from '@reduxjs/toolkit';
import authReducer from './state/authSlice.js';
import ticketReducer from './state/ticketSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tickets: ticketReducer,
  },
});
