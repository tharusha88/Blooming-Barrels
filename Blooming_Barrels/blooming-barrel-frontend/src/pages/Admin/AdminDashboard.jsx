import { Navigate, useOutlet } from 'react-router-dom';
import AdminMenu from './AdminMenu';
import './components/AdminPage.css';
import './AdminDashboard.css';

/** The frame around every admin page, in place of the shop's own menu. ProtectedRoute has already checked that the user is an admin. */
export default function AdminDashboard() {
  const page = useOutlet();
  if (!page) return <Navigate to="/admin" replace />; // /admin/dashboard has no page of its own.

  return (
    <div className="admin-work admin-shell">
      <AdminMenu />
      <div id="admin-content" className="admin-main" tabIndex={-1}>{page}</div>
    </div>
  );
}
