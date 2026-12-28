const isPublished = (article) => !article.status || article.status === 'published';

/** Totals across a list of articles. The rating weighs every reader's vote equally. */
export const summariseArticles = (articles) => {
  const votes = articles.reduce((sum, article) => sum + Number(article.rating_count || 0), 0);
  const points = articles.reduce((sum, article) => sum + Number(article.rating_average || 0) * Number(article.rating_count || 0), 0);
  const published = articles.filter(isPublished).length;
  return {
    published,
    drafts: articles.length - published,
    views: articles.reduce((sum, article) => sum + Number(article.views_count || 0), 0),
    rating: votes ? `${(points / votes).toFixed(1)} of 5` : null, // Nobody has voted yet.
  };
};

export const describeRating = (article) =>
  (Number(article.rating_count) > 0 ? `${Number(article.rating_average).toFixed(1)} (${article.rating_count})` : 'None');
