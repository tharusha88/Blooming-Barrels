import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useCart } from '../../context/useCart';
import { dashboardPath } from '../../utils/roles';
import AccountMenu from './AccountMenu';
import SearchBox from './SearchBox';
import './Navbar.css';

const LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/design', label: 'Garden design' },
  { to: '/blog', label: 'Care guides' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isLoggedIn, signOut } = useAuth();
  const { cartCount, openDrawer } = useCart();
  const [atTop, setAtTop] = useState(true);
  const [openAt, setOpenAt] = useState(null); // The menu belongs to the page it was opened on, so navigating closes it.
  const open = openAt === pathname;

  useEffect(() => {
    const update = () => setAtTop(window.scrollY < 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setOpenAt(null); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleSignOut = () => { setOpenAt(null); navigate('/'); signOut(); };
  const onBag = () => { if (isLoggedIn && pathname !== '/cart') openDrawer(); else navigate('/cart'); };

  return (
    <header className={`nav ${atTop ? 'nav--top' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="nav-bar">
        <Link className="nav-brand" to="/">Blooming Barrels</Link>
        <nav id="site-menu" className="nav-menu" aria-label="Main">
          {LINKS.map(({ to, label }) => <NavLink key={to} className="nav-link" to={to}>{label}</NavLink>)}
          <Link className="nav-link nav-only-menu" to="/wishlist">Wishlist</Link>
        </nav>
        <div className="nav-search"><SearchBox onDone={() => setOpenAt(null)} /></div>
        <div className="nav-tools">
          {isLoggedIn
            ? <AccountMenu user={user} dashboard={dashboardPath(user)} onSignOut={handleSignOut} />
            : <NavLink className="nav-link nav-signin" to="/login">Sign in</NavLink>}
          <Link className="nav-icon nav-heart" to="/wishlist" aria-label="Wishlist"><Heart size={23} aria-hidden="true" /></Link>
          <button type="button" className="nav-icon nav-bag" aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} onClick={onBag}>
            <ShoppingBag size={23} aria-hidden="true" />
            {cartCount > 0 && <span key={cartCount} className="nav-count">{cartCount}</span>}
          </button>
          <button
            type="button" className="nav-icon nav-toggle" aria-expanded={open} aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpenAt(open ? null : pathname)}
          >
            {open ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
