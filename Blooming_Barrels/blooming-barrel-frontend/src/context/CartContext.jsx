import { useCallback, useEffect, useMemo, useState } from 'react';
import { addToCart, getCart, removeFromCart, updateCartItem } from '../utils/api';
import { useAuth } from './useAuth';
import { CartContext } from './useCart';

export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState({ owner: undefined, items: [], error: null });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const fetchCart = useCallback(async () => {
    const result = userId === null ? { success: true, cart: { items: [] } } : await getCart();
    setState({ owner: userId, items: result.success ? result.cart.items : [], error: result.success ? null : result.error });
    return result;
  }, [userId]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const apply = useCallback(async (request) => {
    const result = await request;
    if (result.success) setState({ owner: userId, items: result.cart.items, error: null });
    return result;
  }, [userId]);

  const value = useMemo(() => ({
    cart: state.items,
    cartCount: state.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    cartTotal: state.items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
    error: state.error,
    loading: state.owner !== userId,
    fetchCart,
    addItem: (productId, quantity = 1) => apply(addToCart(productId, quantity)),
    setQuantity: (productId, quantity) => apply(updateCartItem(productId, quantity)),
    removeItem: (productId) => apply(removeFromCart(productId)),
    drawerOpen, openDrawer, closeDrawer,
  }), [state, userId, fetchCart, apply, drawerOpen, openDrawer, closeDrawer]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
