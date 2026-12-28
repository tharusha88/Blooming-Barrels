import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';

export default function NotFound() {
  return (
    <>
      <title>Page not found | Blooming Barrels</title>
      <PageHero photo="desert-dusk" position="40% 70%" title="Nothing grows here." text="The address may be mistyped, or the page may have moved.">
        <p style={{ marginTop: '1.5rem' }}><Link className="bb-btn" to="/shop">Go to the shop</Link></p>
      </PageHero>
    </>
  );
}
