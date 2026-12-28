import { formatCount } from '../../../utils/labels';
import './Pagination.css';

export default function Pagination({ page, totalPages, summary, onChange, busy = false }) {
  return (
    <nav className="admin-pages" aria-label="Pages">
      <p role="status">{summary}{totalPages > 1 && `, page ${formatCount(page)} of ${formatCount(totalPages)}`}</p>
      {totalPages > 1 && (
        <div className="admin-row-actions">
          <button type="button" className="admin-act" disabled={busy || page <= 1} onClick={() => onChange(page - 1)}>Previous page</button>
          <button type="button" className="admin-act" disabled={busy || page >= totalPages} onClick={() => onChange(page + 1)}>Next page</button>
        </div>
      )}
    </nav>
  );
}
