// The shop's own layout photos each have a half-size copy for phones.
const sizesOf = (photo) => {
  const [, name] = photo.match(/^(\/images\/layouts\/.+)\.webp$/) || [];
  return name ? `${name}-small.webp 800w, ${photo} 1600w` : undefined;
};

/** The backend's template row as the page uses it. */
export const toLayout = (row) => ({
  id: row.id,
  title: row.title || 'Garden layout',
  description: row.description || '',
  photo: row.cover_image || row.img || '',
  photoSizes: sizesOf(row.cover_image || row.img || ''),
  pdf: row.diy_pdf || '',
  facts: [
    ['Style', row.style],
    ['Sunlight', row.sunlight],
    ['Size', row.size_label],
    ['Budget', row.budget_label],
  ].filter(([, value]) => value),
});
