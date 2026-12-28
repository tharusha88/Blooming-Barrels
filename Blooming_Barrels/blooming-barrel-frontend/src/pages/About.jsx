import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import DayScene from './Home/DayScene';
import './About.css';

export default function About() {
  return (
    <>
      <title>About | Blooming Barrels</title>
      <PageHero photo="desert-dusk" position="40% 70%" title="We help things grow in small spaces and large ones." />
      <p className="bb-wrap about-lead">
        A balcony pot and a full landscape need the same three things: the right plant, a sensible plan, and someone to ask when a leaf turns yellow.
      </p>
      <DayScene />
      <section className="bb-wrap about-close" aria-labelledby="about-title">
        <h2 id="about-title">What we care about</h2>
        <p>Guidance that puts you first, sustainable choices, and designs simple enough to look after.</p>
        <div className="about-actions">
          <Link className="bb-btn" to="/shop">Go to the shop</Link>
          <Link className="bb-btn bb-btn--quiet" to="/design">Browse garden layouts</Link>
        </div>
      </section>
    </>
  );
}
