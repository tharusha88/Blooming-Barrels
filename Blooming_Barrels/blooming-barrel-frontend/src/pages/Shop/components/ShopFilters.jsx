import { countBy, lightOf } from '../filters';
import { formatPrice } from '../../../utils/format';

function Choices({ title, name, options, total, value, onPick }) {
  return (
    <fieldset className="filter">
      <legend className="filter-title">{title}</legend>
      {[['', total], ...options].map(([option, count]) => (
        <label key={option || 'all'} className="filter-choice">
          <input type="radio" name={name} checked={value === option} onChange={() => onPick(option)} />
          <span>{option || 'All'}</span>
          <span className="filter-count">{count}</span>
        </label>
      ))}
    </fieldset>
  );
}

export default function ShopFilters({ products, choice, onChange }) {
  const most = Math.ceil(Math.max(0, ...products.map(({ price }) => price)));
  const max = Math.min(Number(choice.max) || most, most);
  const lights = countBy(products, lightOf);
  return (
    <>
      <Choices title="Category" name="type" options={countBy(products, (p) => p.category_name)} total={products.length} value={choice.type} onPick={(type) => onChange({ type })} />
      {lights.length > 1 && <Choices title="Light" name="light" options={lights} total={products.length} value={choice.light} onPick={(light) => onChange({ light })} />}
      <div className="filter">
        <label className="filter-title" htmlFor="shop-max">Price up to {formatPrice(max)}</label>
        <input
          id="shop-max" className="filter-range" type="range" min="0" max={most} step="50" value={max} aria-valuetext={formatPrice(max)}
          onChange={({ target }) => onChange({ max: Number(target.value) >= most - 49 ? '' : target.value })}
        />
      </div>
    </>
  );
}
