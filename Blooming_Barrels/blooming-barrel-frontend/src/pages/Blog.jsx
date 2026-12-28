import { useCallback, useEffect, useState } from 'react';
import ArticleCard from '../components/ArticleCard';
import PageHero from '../components/PageHero';
import StateMessage from '../components/StateMessage';
import { getArticleCategories, getArticles } from '../utils/api';
import './Blog.css';

const ALL = 'All guides';

export default function Blog() {
  const [state, setState] = useState({ status: 'loading', articles: [], categories: [], error: '' });
  const [category, setCategory] = useState(ALL);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const [articles, categories] = await Promise.all([getArticles(), getArticleCategories()]);
    setState(articles.success
      ? { status: 'ready', articles: articles.articles, categories: categories.success ? categories.categories : [], error: '' }
      : { status: 'failed', articles: [], categories: [], error: articles.error });
  }, []);
  useEffect(() => { load(); }, [load]);

  const { status, articles, categories, error } = state;
  const words = search.trim().toLowerCase();
  const shown = articles.filter((article) =>
    (category === ALL || article.category_name === category)
    && (!words || `${article.title} ${article.excerpt || ''}`.toLowerCase().includes(words)));
  const used = categories.filter(({ name }) => name !== 'Uncategorized' && articles.some((article) => article.category_name === name));
  const lead = category === ALL && !words ? shown.find((article) => article.featured_image) : null;
  const rest = shown.filter((article) => article !== lead);

  return (
    <>
      <title>Care guides | Blooming Barrels</title>
      <PageHero photo="cactus-sunset" position="50% 55%" title="How to keep it growing." text="Light, water, soil and the small mistakes that kill cacti.">
        <div className="guides-search">
          <label className="visually-hidden" htmlFor="guides-search">Search the guides</label>
          <input id="guides-search" type="search" className="bb-input" placeholder="Search the guides" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
      </PageHero>
      <div className="bb-wrap guides">
        {status === 'loading' && <StateMessage busy title="Fetching the guides" />}
        {status === 'failed' && <StateMessage title="The guides could not load" text={error} action={{ label: 'Try again', onClick: load }} />}
        {status === 'ready' && articles.length === 0 && <StateMessage title="No guides published yet" text="The first ones will appear here." />}
        {used.length > 1 && (
          <div className="guides-filter" role="group" aria-label="Filter by topic">
            {[ALL, ...used.map(({ name }) => name)].map((name) => (
              <button key={name} type="button" className="guides-topic" aria-pressed={name === category} onClick={() => setCategory(name)}>{name}</button>
            ))}
          </div>
        )}
        {lead && <ArticleCard article={lead} lead />}
        {rest.length > 0 && <div className="guides-grid">{rest.map((article) => <ArticleCard key={article.id} article={article} />)}</div>}
        {status === 'ready' && articles.length > 0 && shown.length === 0 && (
          <StateMessage title="No guide matches that" text="Try a shorter word, or look through every topic." action={{ label: 'Show all guides', onClick: () => { setSearch(''); setCategory(ALL); } }} />
        )}
      </div>
    </>
  );
}
