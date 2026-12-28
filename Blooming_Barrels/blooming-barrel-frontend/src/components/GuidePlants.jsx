import { useCatalogue } from '../hooks/useCatalogue';
import ProductCard from '../pages/Shop/components/ProductCard';
import './GuidePlants.css';

const SHOWN = 5;

/** A few plants from the shop at the end of a care guide. */
export default function GuidePlants() {
  const plants = useCatalogue().products.filter((product) => product.image_url).slice(0, SHOWN);
  if (plants.length === 0) return null;
  return (
    <section className="guide-plants" aria-labelledby="guide-plants-title">
      <h2 id="guide-plants-title" className="guide-plants-title">Put it into practice</h2>
      <ul className="guide-plants-row">{plants.map((product) => <li key={product.id}><ProductCard product={product} /></li>)}</ul>
    </section>
  );
}
