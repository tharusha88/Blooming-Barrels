import './StatCard.css';

/** One figure in a line of figures. Wrap a set of them in <dl className="admin-figures">. */
export default function StatCard({ label, value }) {
  return (
    <div className="admin-figure">
      <dt className="admin-figure-label">{label}</dt>
      <dd className="admin-figure-value">{value}</dd>
    </div>
  );
}
