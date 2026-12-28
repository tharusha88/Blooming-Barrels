import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import { useWishlist } from '../context/useWishlist';

/** Add to cart, save to wishlist and buy, with the sign-in step and messages handled once. */
export function useShopActions(product) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isLoggedIn } = useAuth();
  const { addItem, openDrawer } = useCart();
  const { isSaved, toggle } = useWishlist();
  const [busy, setBusy] = useState(false);
  const saved = Boolean(product) && isSaved(product.id);

  const signedIn = (purpose) => {
    if (isLoggedIn) return true;
    toast.info(`Sign in to ${purpose}.`);
    navigate('/login', { state: { from: pathname } });
    return false;
  };

  /** From the product page the cart slides open. From a list, a short message lets you keep adding. */
  const addToCart = async (quantity = 1, { showCart = false } = {}) => {
    if (!signedIn('add this to your cart')) return;
    setBusy(true);
    const result = await addItem(product.id, quantity);
    setBusy(false);
    if (!result.success) toast.error(result.error);
    else if (showCart) openDrawer();
    else toast.success(`${product.name} is in your cart.`);
  };

  const toggleSaved = async () => {
    if (!signedIn('save this to your wishlist')) return;
    setBusy(true);
    try {
      await toggle(product.id, saved);
      toast.success(saved ? `${product.name} removed from your wishlist.` : `${product.name} saved to your wishlist.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const buyNow = (quantity = 1) => {
    if (!signedIn('buy this')) return;
    const { id, name, price, image_url } = product;
    navigate('/checkout', { state: { item: { product_id: id, name, price, image_url, quantity } } });
  };

  return { busy, saved, addToCart, toggleSaved, buyNow };
}
