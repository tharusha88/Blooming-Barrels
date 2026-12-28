import { Link, useLocation } from 'react-router-dom';
import OrderLines from '../components/OrderLines';
import PageHero from '../components/PageHero';
import { formatPrice } from '../utils/format';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const order = useLocation().state?.order;
  return (
    <>
      <title>Order placed | Blooming Barrels</title>
      <PageHero slim photo="cactus-sunset" position="50% 55%" title={order?.id ? `Order ${order.id} is placed` : 'Your order is placed'} text="You can follow its status on your orders page." />
      <div className="bb-wrap page-body placed">
      {order?.items?.length > 0 && (
        <>
          <OrderLines items={order.items} />
          <p className="placed-total"><span>Total</span><span>{formatPrice(order.total)}</span></p>
        </>
      )}
      <div className="placed-actions">
        <Link className="bb-btn" to="/order-history">See your orders</Link>
        <Link className="bb-btn bb-btn--quiet" to="/shop">Keep shopping</Link>
      </div>
      </div>
    </>
  );
}
