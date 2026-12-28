import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import OrderLines from '../components/OrderLines';
import PageHero from '../components/PageHero';
import StateMessage from '../components/StateMessage';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';
import { reloadCatalogue } from '../hooks/useCatalogue';
import { placeOrder } from '../utils/api';
import { formatPrice } from '../utils/format';
import './Checkout.css';

const CHECKS = {
  name: (v) => v.trim().length >= 2 || 'Enter your full name.',
  email: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || 'Enter an email address like name@example.com.',
  phone: (v) => /^\d{9,15}$/.test(v.replace(/[\s()+-]/g, '')) || 'Enter a phone number with 9 to 15 digits.',
  address: (v) => v.trim().length >= 5 || 'Enter the address to deliver to.',
};

export default function Checkout() {
  const { user } = useAuth();
  const { cart, loading, error: cartError, fetchCart } = useCart();
  const navigate = useNavigate();
  const single = useLocation().state?.item;
  const items = single ? [single] : cart;
  const total = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);

  const [form, setForm] = useState(() => ({
    name: [user?.first_name, user?.last_name].filter(Boolean).join(' '),
    email: user?.email || '', phone: user?.phone || '', address: user?.address || '',
  }));
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const onChange = ({ target }) => {
    setForm((before) => ({ ...before, [target.name]: target.value }));
    setErrors((before) => ({ ...before, [target.name]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = Object.fromEntries(Object.entries(CHECKS).map(([key, check]) => [key, check(form[key])]).filter(([, message]) => message !== true));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { event.currentTarget.elements[first].focus(); return; }

    setSending(true);
    const result = await placeOrder({
      ...form,
      phone: form.phone.replace(/[\s()-]/g, ''),
      items: items.map(({ product_id, quantity, price }) => ({ product_id, quantity: Number(quantity), price })),
      total,
    });
    setSending(false);
    if (!result.success) { setErrors({ submit: result.error }); return; }
    fetchCart();
    reloadCatalogue(); // Stock has changed.
    navigate('/order-success', { replace: true, state: { order: { id: result.order_id, total: result.total ?? total, items } } });
  };

  const field = (name, label, props = {}) => {
    const Tag = props.rows ? 'textarea' : 'input';
    return (
      <div className="bb-field">
        <label htmlFor={`checkout-${name}`}>{label}</label>
        <Tag
          id={`checkout-${name}`} name={name} className="bb-input" value={form[name]} onChange={onChange}
          aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `checkout-${name}-error` : undefined} {...props}
        />
        {errors[name] && <p id={`checkout-${name}-error`} className="bb-error">{errors[name]}</p>}
      </div>
    );
  };

  let state = null;
  if (!single && loading) state = <StateMessage busy title="Fetching your order" />;
  else if (!single && cartError) state = <StateMessage title="Your cart could not load" text={cartError} action={{ label: 'Try again', onClick: fetchCart }} />;
  else if (items.length === 0) state = <StateMessage title="There is nothing to check out" text="Your cart is empty." action={{ label: 'Go to the shop', to: '/shop' }} />;

  return (
    <>
      <title>Checkout | Blooming Barrels</title>
      <PageHero slim photo="window-morning" position="50% 60%" title="Checkout" />
      <div className="bb-wrap page-body">
      {state || (
        <div className="checkout">
          <form className="checkout-form" onSubmit={onSubmit} noValidate>
            <h2 className="checkout-heading">Where should it go?</h2>
            {field('name', 'Full name', { autoComplete: 'name' })}
            {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
            {field('address', 'Delivery address', { rows: 3, autoComplete: 'street-address' })}
            {errors.submit && <p className="bb-error" role="alert">{errors.submit}</p>}
            <button type="submit" className="bb-btn" disabled={sending}>{sending ? 'Placing order' : 'Place order'}</button>
          </form>
          <section className="checkout-order" aria-label="Your order">
            <h2 className="checkout-heading">Your order</h2>
            <OrderLines items={items} />
            <p className="checkout-total"><span>Total</span><span>{formatPrice(total)}</span></p>
          </section>
        </div>
      )}
      </div>
    </>
  );
}
