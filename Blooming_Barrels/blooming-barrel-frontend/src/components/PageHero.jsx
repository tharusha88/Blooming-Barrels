import './PageHero.css';

/** Wide photo opening for a page. `slim` is the short version for the cart, orders and other task pages. */
export default function PageHero({ photo, position = 'center', slim = false, title, text, children }) {
  return (
    <header className={`page-hero ${slim ? 'page-hero--slim' : ''}`} data-top>
      <img
        className="page-hero-photo"
        src={`/images/garden/${photo}.webp`}
        srcSet={`/images/garden/${photo}-small.webp 800w, /images/garden/${photo}.webp 1536w`}
        sizes="100vw"
        alt=""
        fetchPriority="high"
        style={{ objectPosition: position }}
      />
      <div className="bb-wrap page-hero-copy">
        <h1 className="page-hero-title">{title}</h1>
        {text && <p className="page-hero-text">{text}</p>}
        {children}
      </div>
    </header>
  );
}
