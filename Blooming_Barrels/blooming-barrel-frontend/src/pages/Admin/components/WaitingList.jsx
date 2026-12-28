import { Link } from 'react-router-dom';
import { formatCount } from '../../../utils/labels';
import './WaitingList.css';

const KINDS = [
  { key: 'pendingOrders', one: 'order to confirm', many: 'orders to confirm', to: '/admin/orders?status=pending' },
  { key: 'ordersToShip', one: 'order to send', many: 'orders to send', to: '/admin/orders?status=confirmed' },
  { key: 'requests', one: 'garden request to plan', many: 'garden requests to plan', to: '/admin/requests' },
  { key: 'outOfStock', one: 'product out of stock', many: 'products out of stock', to: '/admin/products?show=out' },
  { key: 'lowStock', one: 'product with 5 or fewer left', many: 'products with 5 or fewer left', to: '/admin/products?show=low' },
  { key: 'drafts', one: 'guide still a draft', many: 'guides still drafts', to: '/admin/guides' },
];

/** What someone has to act on, each linking to the place to do it. */
export default function WaitingList({ waiting }) {
  const jobs = KINDS.filter(({ key }) => waiting[key] > 0);
  return (
    <section className="waiting" aria-labelledby="waiting-title">
      <h2 id="waiting-title" className="waiting-title">{jobs.length > 0 ? 'Waiting for you' : 'Nothing is waiting for you'}</h2>
      {jobs.length > 0 ? (
        <ul className="waiting-list">
          {jobs.map(({ key, one, many, to }) => (
            <li key={key}>
              <Link className="waiting-job" to={to}>
                <span className="waiting-count">{formatCount(waiting[key])}</span> {waiting[key] === 1 ? one : many}
              </Link>
            </li>
          ))}
        </ul>
      ) : <p>New orders, garden requests and low stock show up here.</p>}
    </section>
  );
}
