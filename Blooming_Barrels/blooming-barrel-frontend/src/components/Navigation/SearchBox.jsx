import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCatalogue } from '../../hooks/useCatalogue';
import { formatPrice } from '../../utils/format';
import { matchesWords } from '../../pages/Shop/filters';
import ProductPhoto from '../ProductPhoto';
import './SearchBox.css';

const MOST = 5;

export default function SearchBox({ onDone }) {
  const id = useId();
  const navigate = useNavigate();
  const { products } = useCatalogue();
  const [words, setWords] = useState('');
  const [open, setOpen] = useState(false);
  const typed = words.trim();
  const found = typed ? products.filter((product) => matchesWords(product, typed)) : [];

  const finish = () => { setOpen(false); setWords(''); onDone?.(); };
  const onSubmit = (event) => {
    event.preventDefault();
    if (!typed) return;
    navigate(`/shop?q=${encodeURIComponent(typed)}`);
    finish();
  };

  return (
    <form
      className="find" role="search" onSubmit={onSubmit}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={(event) => { if (event.key === 'Escape' && open) { event.stopPropagation(); setOpen(false); } }}
    >
      <label className="visually-hidden" htmlFor={id}>Search the shop</label>
      <Search className="find-icon" size={19} aria-hidden="true" />
      <input
        id={id} type="search" className="find-input" placeholder="Search plants and tools" autoComplete="off" value={words}
        onChange={(event) => { setWords(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
      />
      {open && typed && (
        <div className="find-panel">
          <p className="visually-hidden" role="status">{found.length} found</p>
          {found.slice(0, MOST).map((product) => (
            <Link key={product.id} className="find-row" to={`/shop/product/${product.id}`} onClick={finish}>
              <span className="find-frame"><ProductPhoto product={product} /></span>
              <span className="find-name">{product.name}</span>
              <span className="find-price">{formatPrice(product.price)}</span>
            </Link>
          ))}
          {found.length > MOST && <button type="submit" className="find-all">See all {found.length} results</button>}
          {found.length === 0 && <p className="find-none">Nothing matches “{typed}”. Try a shorter word.</p>}
        </div>
      )}
    </form>
  );
}
