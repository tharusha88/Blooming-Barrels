import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, Share2 } from 'lucide-react';
import { toast } from 'react-toastify';
import ProductPhoto from '../../components/ProductPhoto';
import Stage from '../../components/Stage';
import StateMessage from '../../components/StateMessage';
import { useCatalogue } from '../../hooks/useCatalogue';
import { useShopActions } from '../../hooks/useShopActions';
import { getProduct } from '../../utils/api';
import { formatPrice } from '../../utils/format';
import ProductCard from './components/ProductCard';
import ProductFacts from './ProductFacts';
import '../../components/CartLines.css';
import './ProductDetail.css';

const photosOf = (product) => [...new Set([product.image_url, ...(product.images || []).map((image) => image.url)].filter(Boolean))];

const share = async (name) => {
  const link = { title: name, url: window.location.href };
  try {
    if (navigator.share) await navigator.share(link);
    else { await navigator.clipboard.writeText(link.url); toast.success('Link copied.'); }
  } catch (error) {
    if (error.name !== 'AbortError') toast.error('The link could not be copied. Copy it from the address bar.');
  }
};

function ProductView({ product, others }) {
  const photos = photosOf(product);
  const [shown, setShown] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [buyInView, setBuyInView] = useState(true);
  const buy = useRef(null);
  const { busy, saved, addToCart, toggleSaved, buyNow } = useShopActions(product);
  const stock = product.stock_quantity;
  const add = () => addToCart(quantity, { showCart: true });

  // On a phone, a small buy bar takes over once the main buttons have scrolled away.
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setBuyInView(entry.isIntersecting || entry.boundingClientRect.top > 0));
    watcher.observe(buy.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div data-product={product.id}>
      <title>{`${product.name} | Blooming Barrels`}</title>
      <Stage photo={photos[shown]} className="item-stage" aria-label={product.name}>
        <div className="bb-wrap item">
          <div className="item-gallery">
            <div className="item-frame"><ProductPhoto product={{ ...product, image_url: photos[shown] }} alt={product.name} loading="eager" /></div>
            {photos.length > 1 && (
              <div className="item-thumbs">
                {photos.map((url, i) => (
                  <button key={url} type="button" className="item-thumb" aria-label={`Show photo ${i + 1} of ${photos.length}`} aria-pressed={i === shown} onClick={() => setShown(i)}><img src={url} alt="" /></button>
                ))}
              </div>
            )}
          </div>
          <div className="item-info">
            <Link className="item-back" to={product.category_name ? `/shop?type=${encodeURIComponent(product.category_name)}` : '/shop'}>{product.category_name || 'The shop'}</Link>
            <h1 className="item-name">{product.name}</h1>
            {product.description && <p className="item-text">{product.description}</p>}
            <p className="item-price">{formatPrice(product.price)}</p>
            <p className="item-stock">{stock > 0 ? 'In stock' : 'Sold out for now'}</p>
            <div ref={buy} className="item-buy">
              <div className="count" role="group" aria-label="Quantity">
                <button type="button" className="count-step" aria-label="One fewer" disabled={quantity === 1} onClick={() => setQuantity(quantity - 1)}><Minus size={20} aria-hidden="true" /></button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" className="count-step" aria-label="One more" disabled={quantity >= stock} onClick={() => setQuantity(quantity + 1)}><Plus size={20} aria-hidden="true" /></button>
              </div>
              <button type="button" className="bb-btn" disabled={busy || stock < 1} onClick={add}>Add to cart</button>
              <button type="button" className="bb-btn bb-btn--line" disabled={busy || stock < 1} onClick={() => buyNow(quantity)}>Buy now</button>
            </div>
            <div className="item-extra">
              <button type="button" className="item-tool" aria-pressed={saved} disabled={busy} onClick={toggleSaved}>
                <Heart size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />{saved ? 'Saved to wishlist' : 'Save to wishlist'}
              </button>
              <button type="button" className="item-tool" onClick={() => share(product.name)}><Share2 size={20} aria-hidden="true" />Share</button>
            </div>
          </div>
        </div>
      </Stage>
      <ProductFacts facts={product.specifications} />
      {others.length > 0 && (
        <section className="bb-wrap item-more" aria-labelledby="more-title">
          <h2 id="more-title" className="item-more-title">More from the shelf</h2>
          <ul className="item-more-grid">{others.map((other) => <li key={other.id}><ProductCard product={other} /></li>)}</ul>
        </section>
      )}
      {!buyInView && stock > 0 && (
        <div className="item-bar"><p><strong>{product.name}</strong><span>{formatPrice(product.price)}</span></p><button type="button" className="bb-btn" disabled={busy} onClick={add}>Add to cart</button></div>
      )}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { products } = useCatalogue();
  const [result, setResult] = useState(null);
  const [tries, setTries] = useState(0);

  // A late reply for a page you already left is ignored.
  useEffect(() => {
    let current = true;
    getProduct(id).then((next) => { if (current) setResult({ ...next, id }); });
    return () => { current = false; };
  }, [id, tries]);

  const ready = result?.id === id;
  // The list the shop already loaded shows the product at once, and the fresh copy replaces it.
  const product = ready && result.success ? result.product : products.find((item) => String(item.id) === id);
  if (product && !(ready && !result.success)) {
    const alike = products.filter((item) => item.id !== product.id && item.category_name === product.category_name);
    const rest = products.filter((item) => item.id !== product.id && !alike.includes(item));
    const start = Math.max(0, alike.findIndex((item) => item.id > product.id));
    return <ProductView key={id} product={product} others={[...alike.slice(start), ...alike.slice(0, start), ...rest].slice(0, 5)} />;
  }
  return (
    <div className="bb-page bb-wrap">
      {!ready ? <StateMessage busy title="Fetching this product" /> : (
        <StateMessage
          title={result.status === 404 ? 'This product is no longer in the shop' : 'This product could not load'}
          text={result.status === 404 ? 'It may have sold out or been removed.' : result.error}
          action={result.status === 404 ? { label: 'Back to the shop', to: '/shop' } : { label: 'Try again', onClick: () => setTries(tries + 1) }}
        />
      )}
    </div>
  );
}
