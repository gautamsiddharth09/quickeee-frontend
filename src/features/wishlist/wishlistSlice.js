import { createSlice } from '@reduxjs/toolkit';

/**
 * Wishlist slice.
 * Stores wished productIds and a small snapshot for rendering.
 */
const initialState = {
  items: [], // { productId, name, brand, image, price, mrp }
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload;
      const idx = state.items.findIndex((it) => it.productId === product.productId);
      if (idx >= 0) {
        state.items.splice(idx, 1);
      } else {
        state.items.push({
          productId: product.productId,
          name: product.name,
          brand: product.brand,
          image: product.image,
          price: product.price,
          mrp: product.mrp,
        });
      }
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((it) => it.productId !== action.payload);
    },
  },
});

export const { toggleWishlist, removeFromWishlist } = wishlistSlice.actions;
export const selectWishlistItems = (state) => state.wishlist.items;
export const selectIsWished = (productId) => (state) =>
  state.wishlist.items.some((it) => it.productId === productId);

export default wishlistSlice.reducer;
