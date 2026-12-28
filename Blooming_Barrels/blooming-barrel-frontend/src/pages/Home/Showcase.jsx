import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Stage from '../../components/Stage';
import { useShopActions } from '../../hooks/useShopActions';
import { formatPrice } from '../../utils/format';
import './Showcase.css';

/**
 * The opening scene. Every plant stands on one long windowsill, each showing through a narrow gap.
 * Picking one opens its frame like a curtain, and its own colours light the page.
 */
export default function Showcase({ products }) {
  const [index, setIndex] = useState(0);
  const strip = useRef(null);
  const product = products[index];
  const { busy, addToCart } = useShopActions(product);

  const pick = (i) => {
    setIndex(i);
    const slice = strip.current.children[i];
    strip.current.scrollTo({ left: slice.offsetLeft - strip.current.clientWidth / 4, behavior: 'smooth' });
  };

  return (
    <Stage photo={product.image_url} className="show" aria-label="Plants in the shop">
      <h1 className="visually-hidden">Blooming Barrels: potted cacti, tools and garden design</h1>
      <div className="show-inner">
        <div className="show-copy" aria-live="polite">
          <div key={product.id} className="show-card">
            <h2 className="show-name">{product.name}</h2>
            <p className="show-text">{product.description}</p>
            <p className="show-price">{formatPrice(product.price)}</p>
          </div>
          <div className="show-actions">
            <button type="button" className="bb-btn" disabled={busy} onClick={() => addToCart()}>Add to cart</button>
            <Link className="bb-btn bb-btn--line" to={`/shop/product/${product.id}`}>See this plant</Link>
          </div>
        </div>
        <div ref={strip} className="show-strip" role="group" aria-label="Pick a plant">
          {products.map((item, i) => (
            <button key={item.id} type="button" className="show-slice" style={{ '--turn': i }} aria-pressed={i === index} aria-label={item.name} onClick={() => pick(i)}>
              <img src={item.image_url} alt="" width="600" height="1000" fetchPriority={i === 0 ? 'high' : 'auto'} />
            </button>
          ))}
        </div>
      </div>
    </Stage>
  );
}
