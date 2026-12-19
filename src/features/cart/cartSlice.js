import { createSlice } from '@reduxjs/toolkit';

/**
 * Cart slice.
 * Each cart item is uniquely identified by productId + selected variant.
 * Quantity is capped (1-10) to keep the demo predictable.
 */
const initialState = {
  items: [], // { productId, name, brand, image, price, mrp, variant, quantity }
};

const findIndex = (items, productId, variant) =>
  items.findIndex((it) => it.productId === productId && it.variant === variant);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { productId, name, brand, image, price, mrp, variant, quantity = 1 } = action.payload;
      const idx = findIndex(state.items, productId, variant);
      if (idx >= 0) {
        // Merge quantities but cap at 10.
        state.items[idx].quantity = Math.min(10, state.items[idx].quantity + quantity);
      } else {
        state.items.push({ productId, name, brand, image, price, mrp, variant, quantity: Math.min(10, quantity) });
      }
    },
    removeFromCart: (state, action) => {
      const { productId, variant } = action.payload;
      state.items = state.items.filter((it) => !(it.productId === productId && it.variant === variant));
    },
    updateQuantity: (state, action) => {
      const { productId, variant, quantity } = action.payload;
      const idx = findIndex(state.items, productId, variant);
      if (idx >= 0) {
        state.items[idx].quantity = Math.max(1, Math.min(10, Number(quantity) || 1));
      }
    },
    changeVariant: (state, action) => {
      const { productId, fromVariant, toVariant } = action.payload;
      if (fromVariant === toVariant) return;
      const fromIdx = findIndex(state.items, productId, fromVariant);
      if (fromIdx < 0) return;
      const toIdx = findIndex(state.items, productId, toVariant);
      if (toIdx >= 0) {
        // Merge into existing variant row.
        state.items[toIdx].quantity = Math.min(10, state.items[toIdx].quantity + state.items[fromIdx].quantity);
        state.items.splice(fromIdx, 1);
      } else {
        state.items[fromIdx].variant = toVariant;
      }
    },
    clearCart: (state) => {
      state.items = [];
    },
    // Used to restore an item on "Undo" after removal.
    insertItem: (state, action) => {
      const { item, index } = action.payload;
      const safeIndex = Math.max(0, Math.min(index, state.items.length));
      state.items.splice(safeIndex, 0, item);
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, changeVariant, clearCart, insertItem } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.reduce((n, it) => n + it.quantity, 0);

export default cartSlice.reducer;
