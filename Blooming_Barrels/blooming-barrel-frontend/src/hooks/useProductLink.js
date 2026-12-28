import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from './useReducedMotion';

const LONGEST_WAIT = 800;

/** Waits until the product page has drawn, so the photo has somewhere to land. */
const arrived = (id) => new Promise((done) => {
  const started = Date.now();
  const look = () => {
    if (document.querySelector(`[data-product='${id}']`) || Date.now() - started > LONGEST_WAIT) done();
    else setTimeout(look, 16);
  };
  look();
});

/** Props for a link around a product photo. The photo itself travels to its place on the product page. */
export function useProductLink(id) {
  const navigate = useNavigate();
  const still = useReducedMotion();
  const to = `/shop/product/${id}`;
  const preload = () => { import('../pages/Shop/ProductDetail'); };

  const onClick = (event) => {
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    const photo = event.currentTarget.querySelector('img');
    if (newTab || still || !photo || !document.startViewTransition) return;
    event.preventDefault();
    // Only one thing may carry the name at a time, so take it off the photo of the page being left.
    document.querySelector('.item-frame')?.style.setProperty('view-transition-name', 'none');
    photo.style.viewTransitionName = 'product-photo';
    document.startViewTransition(async () => {
      photo.style.viewTransitionName = '';
      navigate(to);
      await arrived(id);
    });
  };

  return { to, onClick, onPointerEnter: preload, onFocus: preload };
}
