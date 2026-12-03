import { createContext, useContext, useEffect, useState } from 'react';
import { cartApi, wishlistApi } from '../api/index.js';
import { useAuth } from './AuthContext.jsx';

const emptyCart = {
  items: [],
  itemCount: 0,
  itemsTotal: 0,
  shippingFee: 0,
  total: 0,
};

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [wishlist, setWishlist] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const refreshCart = async () => {
    if (!user) {
      setCart(emptyCart);
      return emptyCart;
    }
    setCartLoading(true);
    try {
      const { data } = await cartApi.get();
      setCart(data.cart);
      return data.cart;
    } finally {
      setCartLoading(false);
    }
  };

  const refreshWishlist = async () => {
    if (!user) {
      setWishlist([]);
      return [];
    }
    setWishlistLoading(true);
    try {
      const { data } = await wishlistApi.get();
      setWishlist(data.wishlist);
      return data.wishlist;
    } finally {
      setWishlistLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setCart(emptyCart);
      setWishlist([]);
      return;
    }
    refreshCart().catch(() => {});
    refreshWishlist().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await cartApi.add(productId, quantity);
    setCart(data.cart);
    return data;
  };

  const updateCartItem = async (productId, quantity) => {
    const { data } = await cartApi.update(productId, quantity);
    setCart(data.cart);
    return data;
  };

  const removeCartItem = async (productId) => {
    const { data } = await cartApi.remove(productId);
    setCart(data.cart);
    return data;
  };

  const clearCart = async () => {
    const { data } = await cartApi.clear();
    setCart(data.cart);
    return data;
  };

  const toggleWishlist = async (productId) => {
    const { data } = await wishlistApi.toggle(productId);
    setWishlist(data.wishlist);
    return data;
  };

  const isWishlisted = (productId) =>
    wishlist.some((product) => product._id === productId);

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        cartLoading,
        wishlistLoading,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        refreshCart,
        refreshWishlist,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used inside ShopProvider');
  return context;
}
