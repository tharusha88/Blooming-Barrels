import './AdminNotice.css';

/** A line of explanation inside a page. `tone="error"` is announced as soon as it appears. */
export default function AdminNotice({ tone = 'info', id, children }) {
  return (
    <div id={id} className={`admin-notice admin-notice--${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      {children}
    </div>
  );
}
