import { Droplets, FlowerPot, Hand, Sun } from './factIcons';

const KNOWN = {
  light: { label: 'Light', icon: Sun },
  water: { label: 'Water', icon: Droplets },
  handling: { label: 'Handling', icon: Hand },
  pot: { label: 'Shown in', icon: FlowerPot },
};
const title = (key) => key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ');

/** The facts saved with a product. Plants have light and water; other products can carry anything. */
export default function ProductFacts({ facts }) {
  const rows = Object.entries(facts || {}).filter(([, value]) => typeof value === 'string' || typeof value === 'number');
  if (rows.length === 0) return null;
  return (
    <section className="bb-wrap facts" aria-label="Good to know">
      <dl className="facts-list">
        {rows.map(([key, value]) => {
          const { label = title(key), icon: Icon } = KNOWN[key] || {};
          return (
            <div key={key} className="fact">
              <dt>{Icon && <Icon size={28} strokeWidth={1.5} aria-hidden="true" />}{label}</dt>
              <dd>{value}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
