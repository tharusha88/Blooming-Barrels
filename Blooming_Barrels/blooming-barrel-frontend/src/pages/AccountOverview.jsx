import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import useRequest from '../hooks/useRequest';
import { getCurrentUser } from '../utils/api';
import { getStoredToken } from '../utils/jwt';
import { dashboardPath } from '../utils/roles';
import AdminPage from './Admin/components/AdminPage';
import RequestState from './Admin/components/RequestState';
import EditProfile from './EditProfile';
import Profile from './Profile';
import ChangePassword from './User/ChangePassword';
import './AccountOverview.css';

const LINKS = [
  { to: '/order-history', label: 'Orders' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Cart' },
];

export default function AccountOverview() {
  const { user: signedInUser, signIn } = useAuth();
  const account = useRequest(getCurrentUser);
  const [open, setOpen] = useState(null); // The part being changed: 'details', 'password' or null.
  const [closed, setClosed] = useState(null); // The part just closed: its button takes focus back.
  const dashboard = dashboardPath(signedInUser);
  const show = (part) => { setOpen(part); setClosed(null); };
  const close = () => { setClosed(open); setOpen(null); };

  const onProfileSaved = (saved) => {
    signIn({ ...signedInUser, ...saved }, getStoredToken()); // Keeps the copy the rest of the site uses up to date.
    close();
    account.reload();
  };

  return (
    <div className="bb-page bb-wrap admin-work">
      <AdminPage title="Your account">
        <div className="account-layout">
          <RequestState request={account} loading="Loading your details" failed="Your details could not load">
            {({ user }) => (
              <div className="account-main">
                <section aria-labelledby="account-details-title">
                  <div className="account-section-head">
                    <h2 id="account-details-title" className="account-heading">Your details</h2>
                    {open !== 'details' && <button type="button" className="bb-btn bb-btn--quiet" autoFocus={closed === 'details'} onClick={() => show('details')}>Edit details</button>}
                  </div>
                  {open === 'details' ? <EditProfile user={user} onSaved={onProfileSaved} onCancel={close} /> : <Profile user={user} />}
                </section>

                <section aria-labelledby="account-password-title">
                  <div className="account-section-head">
                    <h2 id="account-password-title" className="account-heading">Password</h2>
                    {open !== 'password' && <button type="button" className="bb-btn bb-btn--quiet" autoFocus={closed === 'password'} onClick={() => show('password')}>Change password</button>}
                  </div>
                  {open === 'password'
                    ? <ChangePassword email={user.email} onDone={close} />
                    : <p className="account-note">You need your current password to set a new one.</p>}
                </section>
              </div>
            )}
          </RequestState>

          <nav className="account-links" aria-labelledby="account-links-title">
            <h2 id="account-links-title" className="account-heading">Go to</h2>
            <ul>
              {dashboard && <li><Link to={dashboard}>Admin dashboard</Link></li>}
              {LINKS.map(({ to, label }) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </nav>
        </div>
      </AdminPage>
    </div>
  );
}
