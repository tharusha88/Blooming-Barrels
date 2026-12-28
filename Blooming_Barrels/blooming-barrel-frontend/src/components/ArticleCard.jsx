import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';
import Photo from './Photo';
import './ArticleCard.css';

export default function ArticleCard({ article, lead = false }) {
  const minutes = Number(article.read_time) || null;
  return (
    <article className={`guide ${lead ? 'guide--lead' : ''}`}>
      <Link className="guide-link" to={`/blog/${article.id}`}>
        <div className="guide-frame"><Photo src={article.featured_image} /></div>
        <div className="guide-copy">
          <h3 className="guide-title">{article.title}</h3>
          {article.excerpt && <p className="guide-text">{article.excerpt}</p>}
          <p className="guide-meta">
            {formatDate(article.published_at)}
            {minutes && <span>{minutes} min read</span>}
          </p>
        </div>
      </Link>
    </article>
  );
}
