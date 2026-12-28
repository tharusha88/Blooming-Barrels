import { useEffect, useSyncExternalStore } from 'react';
import { getProducts } from '../utils/api';

// Every page shares one copy of the product list, so search, home and shop open without waiting twice.
const FRESH_FOR = 60_000;
let state = { status: 'loading', products: [], error: '' };
let loadedAt = 0;
let request = null;
const listeners = new Set();

const publish = (next) => { state = next; listeners.forEach((listener) => listener()); };
const subscribe = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

/** Plants with a photo lead, then everything else in the order it was added. */
const photosFirst = (products) => [...products].sort((a, b) => Boolean(b.image_url) - Boolean(a.image_url) || a.id - b.id);

export const reloadCatalogue = () => {
  request ??= getProducts(1, 100).then((result) => {
    request = null;
    if (result.success) {
      loadedAt = Date.now();
      publish({ status: 'ready', products: photosFirst(result.products), error: '' });
    } else if (state.status !== 'ready') {
      publish({ status: 'failed', products: [], error: result.error });
    }
  });
  return request;
};

const retry = () => { publish({ status: 'loading', products: [], error: '' }); reloadCatalogue(); };

export function useCatalogue() {
  const catalogue = useSyncExternalStore(subscribe, () => state);
  useEffect(() => { if (Date.now() - loadedAt > FRESH_FOR) reloadCatalogue(); }, []);
  return { ...catalogue, retry };
}
