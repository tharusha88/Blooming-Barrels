import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import StateMessage from '../components/StateMessage';
import { useCatalogue } from '../hooks/useCatalogue';
import ProductCard from './Shop/components/ProductCard';
import ShopFilters from './Shop/components/ShopFilters';
import { SORTS, applyFilters } from './Shop/filters';
import './Shop/Shop.css';

const KEYS = ['q', 'type', 'light', 'max', 'sort'];

export default function Shop() {
  const { status, products, error, retry } = useCatalogue();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const choice = Object.fromEntries(KEYS.map((key) => [key, params.get(key) || '']));
  const shown = applyFilters(products, choice);
  const narrowed = KEYS.some((key) => key !== 'sort' && choice[key]);

  const change = (next) => setParams(
    Object.fromEntries(Object.entries({ ...choice, ...next }).filter(([, value]) => value)),
    { replace: true, preventScrollReset: true },
  );
  const clear = () => change({ q: '', type: '', light: '', max: '' });

  return (
    <>
      <title>Shop | Blooming Barrels</title>
      <header className="shop-head" data-top>
        <h1 className="bb-wrap shop-title">{choice.q ? `Results for “${choice.q}”` : 'The shop'}</h1>
        <div className="shop-sill">
          {products.filter((product) => product.image_url).slice(0, 10).map((product) => (
            <Link key={product.id} className="shop-sill-slot" to={`/shop/product/${product.id}`} aria-label={product.name}><img src={product.image_url} alt="" /></Link>
          ))}
        </div>
      </header>

      <div className="bb-wrap shop">
        {status === 'loading' && <StateMessage busy title="Fetching the plants" />}
        {status === 'failed' && <StateMessage title="The shop could not load" text={error} action={{ label: 'Try again', onClick: retry }} />}
        {status === 'ready' && products.length === 0 && (
          <StateMessage title="The shelves are empty" text="New stock will show up here. In the meantime, the care guides are open." action={{ label: 'Read the care guides', to: '/blog' }} />
        )}
        {products.length > 0 && (
          <div className="shop-layout">
            <button type="button" className="bb-btn bb-btn--quiet shop-toggle" aria-expanded={filtersOpen} aria-controls="shop-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
              <SlidersHorizontal size={19} aria-hidden="true" />{filtersOpen ? 'Hide filters' : 'Filter'}
            </button>
            <aside id="shop-filters" className="shop-filters" data-open={filtersOpen} aria-label="Filters">
              <ShopFilters products={products} choice={choice} onChange={change} />
            </aside>
            <section aria-label="Products">
              <div className="shop-bar">
                <p role="status">{shown.length} {shown.length === 1 ? 'product' : 'products'}</p>
                {narrowed && <button type="button" className="shop-clear" onClick={clear}><X size={17} aria-hidden="true" />Clear filters</button>}
                <label className="shop-sort">Sort by
                  <select className="bb-input" value={SORTS[choice.sort] ? choice.sort : 'featured'} onChange={({ target }) => change({ sort: target.value === 'featured' ? '' : target.value })}>
                    {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                </label>
              </div>
              {shown.length > 0
                ? <ul className="shop-grid">{shown.map((product) => <li key={product.id}><ProductCard product={product} /></li>)}</ul>
                : <StateMessage title="Nothing matches that" text="Try a shorter word, or clear the filters to see everything." action={{ label: 'Clear filters', onClick: clear }} />}
            </section>
          </div>
        )}
      </div>
    </>
  );
}
