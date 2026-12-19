import { configureStore, combineReducers } from '@reduxjs/toolkit';
import cartReducer from '../features/cart/cartSlice';
import couponReducer from '../features/coupon/couponSlice';
import wishlistReducer from '../features/wishlist/wishlistSlice';
import checkoutReducer from '../features/checkout/checkoutSlice';
import orderReducer from '../features/order/orderSlice';

/**
 * Redux store with localStorage persistence.
 * We persist only safe shopping state (cart, coupon, wishlist, checkout prefs, orders).
 * Sensitive payment inputs (card number/CVV/UPI credentials) are never stored in Redux.
 */
const STORAGE_KEY = 'quickeee_state_v1';

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    // Basic shape guard.
    if (typeof parsed !== 'object' || parsed === null) return undefined;
    return parsed;
  } catch {
    return undefined;
  }
};

const saveState = (state) => {
  try {
    const toPersist = {
      cart: state.cart,
      coupon: state.coupon,
      wishlist: state.wishlist,
      checkout: state.checkout,
      order: state.order,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
  } catch {
    // Ignore quota/privacy errors; app still works without persistence.
  }
};

const rootReducer = combineReducers({
  cart: cartReducer,
  coupon: couponReducer,
  wishlist: wishlistReducer,
  checkout: checkoutReducer,
  order: orderReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadState(),
});

// Persist on every change (small state, simple app).
store.subscribe(() => {
  saveState(store.getState());
});
