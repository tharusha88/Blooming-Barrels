import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import { useCart } from '../context/useCart';
import OrderLines from './OrderLines';
import './CartLines.css';

/** The cart's products with quantity and remove buttons. Used by the cart page and the slide-out cart. */
export default function CartLines() {
  const { cart, setQuantity, removeItem } = useCart();
  const [busyId, setBusyId] = useState(null);

  const change = async (item, request) => {
    setBusyId(item.product_id);
    const result = await request;
    setBusyId(null);
    if (!result.success) toast.error(result.error);
  };

  const controls = (item) => {
    const busy = busyId === item.product_id;
    return (
      <div className="cart-controls">
        <div className="count" role="group" aria-label={`Quantity of ${item.name}`}>
          <button type="button" className="count-step" aria-label="One fewer" disabled={busy || item.quantity === 1} onClick={() => change(item, setQuantity(item.product_id, item.quantity - 1))}><Minus size={18} aria-hidden="true" /></button>
          <span aria-live="polite">{item.quantity}</span>
          <button type="button" className="count-step" aria-label="One more" disabled={busy} onClick={() => change(item, setQuantity(item.product_id, item.quantity + 1))}><Plus size={18} aria-hidden="true" /></button>
        </div>
        <button type="button" className="cart-remove" disabled={busy} onClick={() => change(item, removeItem(item.product_id))}>
          Remove<span className="visually-hidden"> {item.name}</span>
        </button>
      </div>
    );
  };

  return <OrderLines items={cart} controls={controls} />;
}
