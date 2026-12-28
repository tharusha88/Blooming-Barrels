import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import DayDial from './DayDial';
import { SCENES } from './scenes';
import './DayScene.css';

const LAST = SCENES.length - 1;
const clamp = (n) => Math.min(1, Math.max(0, n));

/** One day in the garden: scrolling moves the sun, and the light and the scene change with it. */
export default function DayScene() {
  const track = useRef(null);
  const still = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = track.current;
    if (still || !element) return undefined;
    const photos = [...element.querySelectorAll('.day-photo')];
    const copies = [...element.querySelectorAll('.day-copy')];
    let frame = 0;

    const draw = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const progress = clamp(-box.top / (box.height - window.innerHeight));
      const at = progress * LAST;
      element.style.setProperty('--day', progress);
      photos.forEach((photo, i) => {
        // Each new scene fades in over the one before it, so the picture never dips to black.
        photo.style.opacity = i === 0 ? 1 : clamp((at - i + 0.65) / 0.3);
        photo.style.transform = `scale(${1 + 0.1 * clamp((at - i + 1) / 2)})`;
      });
      copies.forEach((copy, i) => { copy.style.opacity = clamp((0.5 - Math.abs(at - i)) / 0.15); });
      setActive(Math.round(at));
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(draw); };

    draw();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, [still]);

  const goTo = useCallback((index, behavior = 'smooth') => {
    const element = track.current;
    const top = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((element.offsetHeight - window.innerHeight) * index) / LAST, behavior });
  }, []);

  return (
    <section ref={track} className={`day ${still ? 'day--still' : ''}`} aria-label="A day in the garden">
      <div className="day-stage" data-tone={SCENES[active].tone}>
        {SCENES.map((scene, i) => (
          <article key={scene.time} className="day-scene" data-tone={scene.tone} data-active={i === active}>
            <div className="day-photo">
              <img
                src={`/images/garden/${scene.photo}.webp`} alt="" loading={i ? 'lazy' : 'eager'} sizes="100vw"
                srcSet={`/images/garden/${scene.photo}-small.webp 800w, /images/garden/${scene.photo}.webp 1536w`}
                style={{ objectPosition: scene.position }}
              />
            </div>
            <div className="bb-wrap day-copy">
              <h2 className="day-title">{scene.title}</h2>
              <p className="day-text">{scene.text}</p>
              <Link
                className={`bb-btn ${scene.tone === 'light' ? 'bb-btn--leaf' : ''}`} to={scene.link.to}
                onFocus={() => { if (!still && i !== active) goTo(i, 'auto'); }}
              >
                {scene.link.label}
              </Link>
            </div>
          </article>
        ))}
        {!still && <DayDial times={SCENES.map((scene) => scene.time)} active={active} onPick={goTo} />}
      </div>
    </section>
  );
}
