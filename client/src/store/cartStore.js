import { create } from 'zustand';

export const useCartStore = create((set) => ({
  cart: null,
  itemCount: 0,

  setCart: (cart) => set({
    cart,
    itemCount: cart?.items?.length || 0
  }),

  addToCart: (product) => set((state) => {
    const newCart = state.cart || { items: [] };
    return {
      cart: {
        ...newCart,
        items: [...newCart.items, { product }]
      },
      itemCount: newCart.items.length + 1
    };
  }),

  removeFromCart: (productId) => set((state) => {
    if (!state.cart) return state;
    const newItems = state.cart.items.filter(
      item => item.product._id !== productId
    );
    return {
      cart: { ...state.cart, items: newItems },
      itemCount: newItems.length
    };
  }),

  clearCart: () => set({ cart: { items: [] }, itemCount: 0 }),
}));
