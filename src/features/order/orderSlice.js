import { createSlice } from '@reduxjs/toolkit';

/**
 * Order slice.
 * Holds the most recent order for the success screen and a local order history.
 * Sensitive payment details are never stored.
 */
const initialState = {
  currentOrder: null,
  history: [],
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
      // Keep a small local history (latest first).
      state.history = [action.payload, ...state.history].slice(0, 10);
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
  },
});

export const { setCurrentOrder, clearCurrentOrder } = orderSlice.actions;
export const selectCurrentOrder = (state) => state.order.currentOrder;
export default orderSlice.reducer;
