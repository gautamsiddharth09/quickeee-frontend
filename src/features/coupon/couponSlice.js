import { createSlice } from '@reduxjs/toolkit';

/**
 * Coupon slice.
 * Stores the single currently applied coupon. Only one coupon is allowed at a time.
 */
const initialState = {
  applied: null, // coupon object
};

const couponSlice = createSlice({
  name: 'coupon',
  initialState,
  reducers: {
    applyCoupon: (state, action) => {
      state.applied = action.payload;
    },
    removeCoupon: (state) => {
      state.applied = null;
    },
  },
});

export const { applyCoupon, removeCoupon } = couponSlice.actions;
export const selectAppliedCoupon = (state) => state.coupon.applied;
export default couponSlice.reducer;
