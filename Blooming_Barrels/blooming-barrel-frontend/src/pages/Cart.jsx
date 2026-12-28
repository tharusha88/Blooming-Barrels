import { Link } from 'react-router-dom';
import CartLines from '../components/CartLines';
import PageHero from '../components/PageHero';
import StateMessage from '../components/StateMessage';
import { useCart } from '../context/useCart';
import { formatPrice } from '../utils/format';
import './Cart.css';

export default function Cart() {
  const { cart, cartCount, cartTotal, error, loading, fetchCart } = useCart();
  const ready = !loading && !error;
  return (
    <>
      <title>Cart | Blooming Barrels</title>
      <PageHero slim photo="shelf-daylight" position="50% 70%" title="Your cart" text={ready && cartCount > 0 ? `${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : ''} />
      <div className="bb-wrap page-body">
        {loading && <StateMessage busy title="Fetching your cart" />}
        {!loading && error && <StateMessage title="Your cart could not load" text={error} action={{ label: 'Try again', onClick: fetchCart }} />}
        {ready && cart.length === 0 && (
          <StateMessage title="Nothing in here yet" text="Add a plant and it will wait for you here." action={{ label: 'Go to the shop', to: '/shop' }} />
        )}
        {ready && cart.length > 0 && (
          <div className="cart-layout">
            <CartLines />
            <aside className="cart-summary" aria-label="Total">
              <p className="cart-total"><span>Total</span><span>{formatPrice(cartTotal)}</span></p>
              <Link className="bb-btn" to="/checkout">Go to checkout</Link>
              <Link className="cart-more" to="/shop">Keep shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
