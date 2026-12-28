import { formatPrice } from '../../../utils/format';
import { countOf, formatCount } from '../../../utils/labels';
import './SalesChart.css';

const nameOf = (month, style) => new Date(`${month}-01T00:00`).toLocaleDateString('en-GB', style);
const short = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 });

/** Three or four round steps that reach past the highest month. */
const stepsFor = (highest) => {
  const rough = highest / 3;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((each) => each * size).find((each) => each >= rough);
  return Array.from({ length: Math.ceil(highest / step) + 1 }, (_, index) => index * step);
};

/** One column a month. Point at a column, or move to it with the keyboard, for its figures; the table holds them all. */
export default function SalesChart({ months }) {
  const highest = Math.max(...months.map((month) => month.total));
  if (highest <= 0) return <p className="admin-table-empty">Nothing was sold in this time. The chart starts with the next order.</p>;
  const steps = stepsFor(highest);
  const top = steps[steps.length - 1];
  const best = months.findIndex((month) => month.total === highest);

  return (
    <figure className="sales">
      <div className="sales-plot">
        {steps.map((step) => <span key={step} className="sales-line" style={{ bottom: `${(step / top) * 100}%` }}><span>{step === 0 ? '0' : `Rs ${short.format(step)}`}</span></span>)}
        <ul className="sales-months">
          {months.map(({ month, total, orders }, index) => (
            <li key={month}>
              <button type="button" className="sales-month" aria-label={`${nameOf(month, { month: 'long', year: 'numeric' })}: ${formatPrice(total)}, ${countOf(orders, 'order')}`}>
                <span className="sales-bar" style={{ height: `${(total / top) * 100}%` }}>{index === best && <span className="sales-best">{formatPrice(total)}</span>}</span>
                <span className={`sales-tip ${index > months.length / 2 ? 'sales-tip--left' : ''}`} aria-hidden="true">
                  <strong>{formatPrice(total)}</strong>
                  {countOf(orders, 'order')} in {nameOf(month, { month: 'long', year: 'numeric' })}
                </span>
              </button>
              <span className="sales-name" aria-hidden="true">{nameOf(month, { month: 'short' }).slice(0, 3)}</span>
            </li>
          ))}
        </ul>
      </div>
      <details className="sales-table">
        <summary>Show these figures as a table</summary>
        <table className="admin-table">
          <thead><tr><th scope="col" className="admin-cell">Month</th><th scope="col" className="admin-cell admin-cell--number">Orders</th><th scope="col" className="admin-cell admin-cell--number">Sales</th></tr></thead>
          <tbody>
            {months.map(({ month, total, orders }) => (
              <tr key={month}><th scope="row" className="admin-cell">{nameOf(month, { month: 'long', year: 'numeric' })}</th><td className="admin-cell admin-cell--number">{formatCount(orders)}</td><td className="admin-cell admin-cell--number">{formatPrice(total)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
