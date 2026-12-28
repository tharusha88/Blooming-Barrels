import { Link } from 'react-router-dom';
import './Footer.css';

const GROUPS = [
  { title: 'Explore', links: [['/shop', 'Shop'], ['/shop?type=Cacti+%26+Succulents', 'Cacti and succulents'], ['/design', 'Garden design'], ['/blog', 'Care guides'], ['/about', 'About us']] },
  { title: 'Your account', links: [['/cart', 'Cart'], ['/wishlist', 'Wishlist'], ['/order-history', 'Orders'], ['/account-overview', 'Account details']] },
];

export default function Footer() {
  return (
    <footer className="foot">
      <img className="foot-mark" src="/images/garden/cactus-mark.webp" alt="" width="252" height="707" loading="lazy" />
      <div className="foot-body">
        <div>
          <p className="foot-name">Blooming Barrels</p>
          <p className="foot-line">Bringing nature inside.</p>
        </div>
        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="foot-title">{group.title}</h2>
            <ul>
              {group.links.map(([to, label]) => <li key={to}><Link className="foot-link" to={to}>{label}</Link></li>)}
            </ul>
          </nav>
        ))}
        <p className="foot-legal">© {new Date().getFullYear()} Blooming Barrels</p>
      </div>
    </footer>
  );
}
