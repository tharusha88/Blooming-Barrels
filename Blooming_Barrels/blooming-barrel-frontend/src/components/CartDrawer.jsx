import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCart } from '../context/useCart';
import { formatPrice } from '../utils/format';
import CartLines from './CartLines';
import StateMessage from './StateMessage';
import './CartDrawer.css';

/** The cart, sliding in over the page so shopping can carry on afterwards. */
export default function CartDrawer() {
  const { cart, cartTotal, error, fetchCart, drawerOpen, closeDrawer } = useCart();
  const { pathname } = useLocation();
  const dialog = useRef(null);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, [drawerOpen]);
  useEffect(() => { closeDrawer(); }, [pathname, closeDrawer]);

  if (!drawerOpen) return null;
  return (
    <dialog
      ref={dialog} className="drawer" aria-labelledby="drawer-title" onCancel={closeDrawer}
      onClick={(event) => { if (event.target === dialog.current || event.target.closest('a')) closeDrawer(); }}
    >
      <div className="drawer-inner">
        <header className="drawer-head">
          <h2 id="drawer-title" className="drawer-title">Your cart</h2>
          <button type="button" className="drawer-close" aria-label="Close cart" onClick={closeDrawer}><X size={24} aria-hidden="true" /></button>
        </header>
        <div className="drawer-body">
          {error && <StateMessage title="Your cart could not load" text={error} action={{ label: 'Try again', onClick: fetchCart }} />}
          {!error && cart.length === 0 && <StateMessage title="Nothing in here yet" text="Add a plant and it will wait for you here." action={{ label: 'Go to the shop', to: '/shop' }} />}
          {!error && cart.length > 0 && <CartLines />}
        </div>
        {!error && cart.length > 0 && (
          <footer className="drawer-foot">
            <p className="drawer-total"><span>Total</span><span>{formatPrice(cartTotal)}</span></p>
            <Link className="bb-btn" to="/checkout">Go to checkout</Link>
            <Link className="drawer-full" to="/cart">Open the full cart</Link>
          </footer>
        )}
      </div>
    </dialog>
  );
}
