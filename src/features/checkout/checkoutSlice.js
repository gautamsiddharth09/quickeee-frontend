import { createSlice } from '@reduxjs/toolkit';

/**
 * Checkout slice.
 * Holds delivery address, delivery slot and payment selection.
 * No sensitive payment credentials are stored here.
 */
const defaultAddress = {
  id: 'addr-1',
  name: 'Gautam Kumar',
  phone: '9876543210',
  line1: 'Flat 12B, Shree Residency',
  line2: 'MG Road, Andheri East',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400069',
  type: 'Home',
};

const initialState = {
  addresses: [defaultAddress],
  selectedAddressId: defaultAddress.id,
  deliverySlot: 'Tomorrow, 10:00 AM - 12:00 PM',
  paymentMethod: 'upi', // upi | card | netbanking | cod
  lastUsedPaymentMethod: null,
};

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    selectAddress: (state, action) => {
      state.selectedAddressId = action.payload;
    },
    addAddress: (state, action) => {
      state.addresses.push(action.payload);
      state.selectedAddressId = action.payload.id;
    },
    updateAddress: (state, action) => {
      const idx = state.addresses.findIndex((a) => a.id === action.payload.id);
      if (idx >= 0) state.addresses[idx] = action.payload;
    },
    setDeliverySlot: (state, action) => {
      state.deliverySlot = action.payload;
    },
    setPaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
    },
    setLastUsedPaymentMethod: (state, action) => {
      state.lastUsedPaymentMethod = action.payload;
    },
  },
});

export const { selectAddress, addAddress, updateAddress, setDeliverySlot, setPaymentMethod, setLastUsedPaymentMethod } =
  checkoutSlice.actions;

export const selectAddresses = (state) => state.checkout.addresses;
export const selectSelectedAddress = (state) =>
  state.checkout.addresses.find((a) => a.id === state.checkout.selectedAddressId) || state.checkout.addresses[0];
export const selectDeliverySlot = (state) => state.checkout.deliverySlot;
export const selectPaymentMethod = (state) => state.checkout.paymentMethod;
export const selectLastUsedPaymentMethod = (state) => state.checkout.lastUsedPaymentMethod;

export default checkoutSlice.reducer;
