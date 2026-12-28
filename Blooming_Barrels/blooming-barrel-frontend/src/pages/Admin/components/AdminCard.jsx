import { useId } from 'react';
import './AdminCard.css';

/** A titled section of a working page. */
export default function AdminCard({ title, actions, children }) {
  const titleId = useId();
  return (
    <section className="admin-section" aria-labelledby={titleId}>
      <div className="admin-section-head">
        <h2 id={titleId} className="admin-section-title">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
