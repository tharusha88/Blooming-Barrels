import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from 'lucide-react';

/** Everything about the signed-in person, behind one button. */
export default function AccountMenu({ user, dashboard, onSignOut }) {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') { setOpen(false); menu.current.querySelector('button').focus(); } };
    const onPress = (event) => { if (!menu.current.contains(event.target)) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPress);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onPress); };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <div ref={menu} className="nav-account">
      <button type="button" className="nav-icon" aria-expanded={open} aria-label="Your account" onClick={() => setOpen(!open)}>
        <User size={23} aria-hidden="true" />
      </button>
      {open && (
        <div className="nav-account-panel">
          <p className="nav-account-name">{user.first_name || user.name || 'Your account'}</p>
          {dashboard && <Link to={dashboard} onClick={close}>Admin dashboard</Link>}
          <Link to="/account-overview" onClick={close}>Account details</Link>
          <Link to="/order-history" onClick={close}>Orders</Link>
          <button type="button" onClick={() => { close(); onSignOut(); }}>Sign out</button>
        </div>
      )}
    </div>
  );
}
