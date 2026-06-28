import { create } from 'zustand';

const useCartStore = create((set, get) => ({
  cartItems: JSON.parse(localStorage.getItem('cartItems')) || [],
  
  addToCart: (product, qty = 1) => {
    const item = {
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      stock: product.stock,
      qty,
      sellerWhatsapp: product.user?.whatsappLink || '',
    };

    const currentCart = get().cartItems;
    const existItem = currentCart.find((x) => x.product === item.product);

    let newCart;
    if (existItem) {
      newCart = currentCart.map((x) =>
        x.product === existItem.product ? item : x
      );
    } else {
      newCart = [...currentCart, item];
    }

    localStorage.setItem('cartItems', JSON.stringify(newCart));
    set({ cartItems: newCart });
  },

  removeFromCart: (id) => {
    const newCart = get().cartItems.filter((x) => x.product !== id);
    localStorage.setItem('cartItems', JSON.stringify(newCart));
    set({ cartItems: newCart });
  },

  clearCart: () => {
    localStorage.removeItem('cartItems');
    set({ cartItems: [] });
  },
  
  getCartTotal: () => {
    return get().cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  },
  
  getCartCount: () => {
    return get().cartItems.reduce((acc, item) => acc + item.qty, 0);
  }
}));

export default useCartStore;
