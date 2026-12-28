import { Link } from 'react-router-dom';
import ProductPhoto from '../../components/ProductPhoto';
import { useShopActions } from '../../hooks/useShopActions';
import { formatPrice } from '../../utils/format';

function ExtraRow({ product }) {
  const { busy, addToCart } = useShopActions(product);
  return (
    <li className="extra">
      <span className="extra-frame"><ProductPhoto product={product} /></span>
      <div>
        <h3 className="extra-name"><Link to={`/shop/product/${product.id}`}>{product.name}</Link></h3>
        <p className="extra-text">{product.description}</p>
      </div>
      <p className="extra-price">{formatPrice(product.price)}</p>
      <button type="button" className="bb-btn bb-btn--quiet" disabled={busy} onClick={() => addToCart()}>Add<span className="visually-hidden"> {product.name} to cart</span></button>
    </li>
  );
}

/** Products that have no photo yet, as a plain list. */
export default function Extras({ products }) {
  return (
    <section className="bb-wrap home-part" aria-labelledby="extras-title">
      <h2 id="extras-title" className="home-title">Tools and extras</h2>
      <ul className="extras">{products.map((product) => <ExtraRow key={product.id} product={product} />)}</ul>
    </section>
  );
}
