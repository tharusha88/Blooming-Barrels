import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiCall } from '../utils/api';
import { useAuth } from './useAuth';
import { WishlistContext } from './useWishlist';

const sameProduct = (item, productId) => Number(item.product_id) === Number(productId);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState({ owner: undefined, items: [], error: null });

  const refresh = useCallback(async () => {
    try {
      const data = userId === null ? { items: [] } : await apiCall('/api/wishlist');
      setState({ owner: userId, items: Array.isArray(data) ? data : data.items || [], error: null });
    } catch (error) {
      setState({ owner: userId, items: [], error: error.message });
    }
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  /** Adds or removes a product. Throws if the server refuses. */
  const toggle = useCallback(async (productId, saved) => {
    if (saved) await apiCall(`/api/wishlist/${productId}`, { method: 'DELETE' });
    else await apiCall('/api/wishlist', { method: 'POST', body: JSON.stringify({ product_id: productId }) });
    await refresh();
  }, [refresh]);

  const value = useMemo(() => ({
    wishlist: state.items,
    error: state.error,
    loading: state.owner !== userId,
    isSaved: (productId) => state.items.some((item) => sameProduct(item, productId)),
    toggle,
    refresh,
  }), [state, userId, toggle, refresh]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
