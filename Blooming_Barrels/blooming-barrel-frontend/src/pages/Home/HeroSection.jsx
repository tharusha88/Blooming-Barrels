import { Link } from 'react-router-dom';
import './HeroSection.css';

export default function HeroSection() {
  return (
    <section className="hero" data-top>
      <img
        className="hero-photo" src="/images/garden/garden-path.webp" fetchPriority="high" sizes="100vw"
        srcSet="/images/garden/garden-path-small.webp 800w, /images/garden/garden-path.webp 1536w"
        alt="A stone path curving between lavender, hydrangeas and tall grasses in low sun"
      />
      <div className="bb-wrap hero-copy">
        <h1 className="hero-title">Your garden, from first pot to last light.</h1>
        <p className="hero-text">Plants, tools and planting plans for windowsills, rooftops and whole back gardens.</p>
        <div className="hero-actions">
          <Link className="bb-btn" to="/shop">Go to the shop</Link>
          <Link className="bb-btn bb-btn--line" to="/design">Plan a garden</Link>
        </div>
      </div>
    </section>
  );
}
