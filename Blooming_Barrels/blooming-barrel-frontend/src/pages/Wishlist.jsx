import PageHero from '../components/PageHero';
import StateMessage from '../components/StateMessage';
import { useWishlist } from '../context/useWishlist';
import ProductCard from './Shop/components/ProductCard';
import './Shop/Shop.css';
import './Wishlist.css';

export default function Wishlist() {
  const { wishlist, error, loading, refresh } = useWishlist();
  return (
    <>
      <title>Wishlist | Blooming Barrels</title>
      <PageHero slim photo="succulent" position="50% 55%" title="Your wishlist" />
      <div className="bb-wrap page-body">
      {loading && <StateMessage busy title="Fetching your wishlist" />}
      {!loading && error && <StateMessage title="Your wishlist could not load" text={error} action={{ label: 'Try again', onClick: refresh }} />}
      {!loading && !error && wishlist.length === 0 && (
        <StateMessage title="Nothing saved yet" text="Use the heart on any product to keep it here." action={{ label: 'Go to the shop', to: '/shop' }} />
      )}
      {wishlist.length > 0 && (
        <ul className="shop-grid wishlist-grid">
          {wishlist.map((item) => (
            <li key={item.product_id}><ProductCard product={{ ...item, id: item.product_id, name: item.product_name || item.name }} /></li>
          ))}
        </ul>
      )}
      </div>
    </>
  );
}
