import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ArticleCard from '../../components/ArticleCard';
import Stage from '../../components/Stage';
import { useCatalogue } from '../../hooks/useCatalogue';
import { getArticles } from '../../utils/api';
import ProductCard from '../Shop/components/ProductCard';
import Extras from './Extras';
import HeroSection from './HeroSection';
import LightPicker from './LightPicker';
import Showcase from './Showcase';
import './Home.css';

const MOST = 10;

export default function Home() {
  const { status, products } = useCatalogue();
  const [articles, setArticles] = useState([]);
  const plants = products.filter((product) => product.image_url).slice(0, MOST);
  const extras = products.filter((product) => !product.image_url);

  useEffect(() => {
    let current = true;
    getArticles().then((result) => { if (current && result.success) setArticles(result.articles.filter((a) => a.featured_image).slice(0, 3)); });
    return () => { current = false; };
  }, []);

  return (
    <>
      <title>Blooming Barrels: potted cacti, tools and garden design</title>
      {status === 'loading' && <Stage className="home-wait" aria-label="Loading the shop" />}
      {status !== 'loading' && (plants.length ? <Showcase products={plants} /> : <HeroSection />)}

      {plants.length > 0 && (
        <section className="bb-wrap home-part" aria-labelledby="shelf-title">
          <div className="home-head">
            <h2 id="shelf-title" className="home-title">On the shelf now</h2>
            <Link className="bb-btn bb-btn--quiet" to="/shop">Go to the shop</Link>
          </div>
          <ul className="home-shelf">{plants.map((product) => <li key={product.id}><ProductCard product={product} /></li>)}</ul>
        </section>
      )}
      <LightPicker products={plants} />

      <section className="home-band" aria-labelledby="band-title">
        <img
          src="/images/garden/rooftop-dusk.webp" alt="" loading="lazy" sizes="100vw"
          srcSet="/images/garden/rooftop-dusk-small.webp 800w, /images/garden/rooftop-dusk.webp 1536w"
        />
        <div className="bb-wrap home-band-copy">
          <h2 id="band-title" className="home-band-title">Got more than a windowsill?</h2>
          <p>Send a photo of your space, compare layouts that could suit it, and ask our gardening team to build the one you like.</p>
          <Link className="bb-btn" to="/design">Plan a garden</Link>
        </div>
      </section>

      {articles.length > 0 && (
        <section className="bb-wrap home-part" aria-labelledby="guides-title">
          <div className="home-head">
            <h2 id="guides-title" className="home-title">Keep it alive</h2>
            <Link className="bb-btn bb-btn--quiet" to="/blog">Read all care guides</Link>
          </div>
          <div className="home-guides">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
        </section>
      )}
      {extras.length > 0 && <Extras products={extras} />}
    </>
  );
}
