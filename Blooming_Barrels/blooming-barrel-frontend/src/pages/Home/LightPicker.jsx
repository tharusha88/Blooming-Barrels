import { Link } from 'react-router-dom';
import { countBy, lightOf } from '../Shop/filters';

// What each kind of light looks like at home. A kind with no words here still gets its own tile.
const PLACES = {
  'Full sun': { photo: 'window-morning', position: '30% 50%', text: 'An open balcony, or a sill the sun reaches for most of the day.' },
  'Bright, indirect': { photo: 'shelf-daylight', position: '50% 60%', text: 'A bright room, a step back from the window.' },
};

export default function LightPicker({ products }) {
  const kinds = countBy(products, lightOf);
  if (kinds.length < 2) return null;
  return (
    <section className="bb-wrap home-part" aria-labelledby="light-title">
      <h2 id="light-title" className="home-title">Where will it live?</h2>
      <div className="light-grid">
        {kinds.map(([light, count]) => {
          const place = PLACES[light] || PLACES['Full sun'];
          return (
            <Link key={light} className="light-tile" to={`/shop?light=${encodeURIComponent(light)}`}>
              <img src={`/images/garden/${place.photo}.webp`} alt="" loading="lazy" style={{ objectPosition: place.position }} />
              <span className="light-copy">
                <span className="light-name">{light}</span>
                {PLACES[light] && <span className="light-text">{place.text}</span>}
                <span className="light-count">See {count} {count === 1 ? 'plant' : 'plants'}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
