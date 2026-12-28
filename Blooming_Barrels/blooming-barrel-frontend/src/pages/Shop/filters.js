/** True when every typed word appears somewhere in the product's name, category or description. */
export const matchesWords = (product, words) => {
  const text = `${product.name} ${product.category_name || ''} ${product.description || ''}`.toLowerCase();
  return words.toLowerCase().split(/\s+/).filter(Boolean).every((word) => text.includes(word));
};

export const lightOf = (product) => product.specifications?.light || '';

/** Each value with how many products have it, in the order they first appear. */
export const countBy = (products, read) => {
  const counts = new Map();
  products.forEach((product) => { const value = read(product); if (value) counts.set(value, (counts.get(value) || 0) + 1); });
  return [...counts];
};

export const SORTS = {
  featured: { label: 'Featured', order: () => 0 },
  low: { label: 'Price, low to high', order: (a, b) => a.price - b.price },
  high: { label: 'Price, high to low', order: (a, b) => b.price - a.price },
  name: { label: 'Name, A to Z', order: (a, b) => a.name.localeCompare(b.name) },
};

/** `choice` comes from the address bar, so a filtered shop can be bookmarked or shared. */
export const applyFilters = (products, { q, type, light, max, sort }) =>
  products
    .filter((product) => (!q || matchesWords(product, q))
      && (!type || product.category_name === type)
      && (!light || lightOf(product) === light)
      && (!max || product.price <= Number(max)))
    .sort((SORTS[sort] || SORTS.featured).order);
