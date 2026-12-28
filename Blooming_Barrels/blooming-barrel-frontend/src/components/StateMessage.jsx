import { Link } from 'react-router-dom';
import './StateMessage.css';

/** One look for loading, empty and failed states. `action` is { label, to } or { label, onClick }. */
export default function StateMessage({ title, text, action, busy = false }) {
  return (
    <div className="state" role={busy ? 'status' : undefined}>
      {busy && <span className="state-sun" aria-hidden="true" />}
      <h2 className="state-title">{title}</h2>
      {text && <p className="state-text">{text}</p>}
      {action?.to && <Link className="bb-btn bb-btn--leaf" to={action.to}>{action.label}</Link>}
      {action?.onClick && <button type="button" className="bb-btn bb-btn--leaf" onClick={action.onClick}>{action.label}</button>}
    </div>
  );
}
