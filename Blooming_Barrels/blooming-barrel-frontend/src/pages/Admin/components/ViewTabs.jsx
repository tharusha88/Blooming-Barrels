import { formatCount } from '../../../utils/labels';
import './ViewTabs.css';

/** Which part of a list to show. views: [{ key, label, count }] */
export default function ViewTabs({ label, views, current, onChange }) {
  return (
    <div className="admin-views" role="group" aria-label={label}>
      {views.map((view) => (
        <button key={view.key} type="button" className="admin-view" aria-pressed={view.key === current} onClick={() => onChange(view.key)}>
          {view.label} <span className="admin-view-count">{formatCount(view.count)}</span>
        </button>
      ))}
    </div>
  );
}
