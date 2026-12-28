import { useCallback, useEffect, useState } from 'react';
import OrderLines from '../components/OrderLines';
import PageHero from '../components/PageHero';
import StateMessage from '../components/StateMessage';
import { useAuth } from '../context/useAuth';
import { getOrders } from '../utils/api';
import { formatDate, formatPrice } from '../utils/format';
import './OrderHistory.css';

export default function OrderHistory() {
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const load = useCallback(() => getOrders(user.id).then(setResult), [user.id]);
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <title>Orders | Blooming Barrels</title>
      <PageHero slim photo="raised-beds" position="50% 55%" title="Your orders" />
      <div className="bb-wrap page-body">
      {!result && <StateMessage busy title="Fetching your orders" />}
      {result && !result.success && <StateMessage title="Your orders could not load" text={result.error} action={{ label: 'Try again', onClick: load }} />}
      {result?.success && result.orders.length === 0 && (
        <StateMessage title="No orders yet" text="Once you buy something, you can follow it from here." action={{ label: 'Go to the shop', to: '/shop' }} />
      )}
      {result?.success && result.orders.map((order) => (
        <section key={order.id} className="past-order" aria-labelledby={`order-${order.id}`}>
          <div className="past-order-head">
            <h2 id={`order-${order.id}`} className="past-order-title">Order {order.id}</h2>
            <p>{formatDate(order.created_at)}</p>
            {order.status && <p className="past-order-status">{order.status}</p>}
            {order.address && <p>To {order.address}</p>}
          </div>
          <div>
            <OrderLines items={order.items || []} />
            <p className="past-order-total"><span>Total</span><span>{formatPrice(order.total)}</span></p>
          </div>
        </section>
      ))}
      </div>
    </>
  );
}
