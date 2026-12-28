import { Link } from 'react-router-dom';
import { Heart, Plus } from 'lucide-react';
import ProductPhoto from '../../../components/ProductPhoto';
import { useProductLink } from '../../../hooks/useProductLink';
import { useShopActions } from '../../../hooks/useShopActions';
import { formatPrice } from '../../../utils/format';
import { lightOf } from '../filters';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { busy, saved, addToCart, toggleSaved } = useShopActions(product);
  const link = useProductLink(product.id);
  const soldOut = product.stock_quantity === 0;
  return (
    <article className="plant">
      <Link className="plant-link" {...link}>
        <div className="plant-frame"><ProductPhoto product={product} /></div>
        <h3 className="plant-name">{product.name}</h3>
        <p className="plant-fact">{lightOf(product) || product.category_name}</p>
      </Link>
      <div className="plant-foot">
        <p className="plant-price">{formatPrice(product.price)}</p>
        <button type="button" className="plant-add" disabled={busy || soldOut} onClick={() => addToCart()}>
          {soldOut ? 'Sold out' : <><Plus size={18} aria-hidden="true" />Add<span className="visually-hidden"> {product.name} to cart</span></>}
        </button>
      </div>
      <button
        type="button" className="plant-save" disabled={busy} aria-pressed={saved} onClick={toggleSaved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      >
        <Heart size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
    </article>
  );
}
