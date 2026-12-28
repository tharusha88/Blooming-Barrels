import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Boxes, ChartNoAxesColumn, ClipboardList, House, LayoutTemplate, LogOut, Menu, MessageSquare,
  NotebookText, Settings, ShieldCheck, Shovel, Store, Truck, Users, X,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { fullName } from '../../utils/labels';

const GROUPS = [
  [{ to: '/admin', label: 'Overview', icon: House, end: true }],
  [{ to: '/admin/orders', label: 'Orders', icon: Truck }, { to: '/admin/products', label: 'Products', icon: Boxes }, { to: '/admin/reports', label: 'Reports', icon: ChartNoAxesColumn }],
  [{ to: '/admin/requests', label: 'Garden requests', icon: ClipboardList }, { to: '/admin/team', label: 'Team and tasks', icon: Shovel }, { to: '/admin/layouts', label: 'Garden layouts', icon: LayoutTemplate }],
  [{ to: '/admin/guides', label: 'Care guides', icon: NotebookText }, { to: '/admin/comments', label: 'Comments', icon: MessageSquare }],
  [{ to: '/admin/users', label: 'Users', icon: Users }, { to: '/admin/roles', label: 'Roles', icon: ShieldCheck }, { to: '/admin/settings', label: 'Settings', icon: Settings }],
];

/** Every admin page. On small screens it folds behind a button in a bar at the top. */
export default function AdminMenu() {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [openAt, setOpenAt] = useState(null); // The menu belongs to the page it was opened on, so navigating closes it.
  const open = openAt === pathname;

  return (
    <div className="admin-side">
      <a className="app-skip" href="#admin-content">Skip the admin menu</a>
      <div className="admin-side-bar">
        <Link className="admin-brand" to="/admin">Blooming Barrels</Link>
        <button type="button" className="admin-toggle" aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpenAt(open ? null : pathname)}>
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          {open ? 'Close menu' : 'Menu'}
        </button>
      </div>
      <div id="admin-menu" className={`admin-menu ${open ? 'admin-menu--open' : ''}`}>
        <nav aria-label="Admin">
          {GROUPS.map((group) => (
            <ul key={group[0].to} className="admin-menu-group">
              {group.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className="admin-menu-link"><item.icon size={18} aria-hidden="true" />{item.label}</NavLink>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <div className="admin-menu-end">
          <Link className="admin-menu-link" to="/"><Store size={18} aria-hidden="true" />See the shop</Link>
          <button type="button" className="admin-menu-link" onClick={() => { navigate('/'); signOut(); }}><LogOut size={18} aria-hidden="true" />Sign out</button>
          <p className="admin-menu-who">Signed in as {fullName(user)}</p>
        </div>
      </div>
    </div>
  );
}
