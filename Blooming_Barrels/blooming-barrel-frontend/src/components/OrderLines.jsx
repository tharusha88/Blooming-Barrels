import { formatPrice } from '../utils/format';
import ProductPhoto from './ProductPhoto';
import './OrderLines.css';

/** Products with photo, name and line total. `controls(item)` can add quantity or remove buttons. */
export default function OrderLines({ items, controls }) {
  return (
    <ul className="lines">
      {items.map((item) => {
        const name = item.product_name || item.name || `Product ${item.product_id}`;
        const price = Number(item.product_price ?? item.price) || 0;
        const quantity = Number(item.quantity) || 1;
        return (
          <li key={item.id ?? item.product_id} className="line">
            <div className="line-frame"><ProductPhoto product={item} /></div>
            <div className="line-copy">
              <p className="line-name">{name}</p>
              <p className="line-each">{controls ? `${formatPrice(price)} each` : `${quantity} at ${formatPrice(price)}`}</p>
              {controls?.({ ...item, name, quantity })}
            </div>
            <p className="line-total">{formatPrice(price * quantity)}</p>
          </li>
        );
      })}
    </ul>
  );
}
