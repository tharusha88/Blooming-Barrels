import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CommentSection from '../components/CommentSection';
import Photo from '../components/Photo';
import StateMessage from '../components/StateMessage';
import GuidePlants from '../components/GuidePlants';
import { getArticle } from '../utils/api';
import { formatDate } from '../utils/format';
import { safeHtml } from '../utils/safeHtml';
import './ArticleDetails.css';

function Article({ article }) {
  const html = useMemo(() => safeHtml(article.content), [article.content]);
  const minutes = Number(article.read_time) || null;
  const [lostPhoto, setLostPhoto] = useState(null); // A missing picture leaves no empty box behind.
  const photo = article.featured_image;
  return (
    <>
      <title>{`${article.title} | Blooming Barrels`}</title>
      <article>
        <header className="read-head">
          <Link className="read-back" to="/blog">All care guides</Link>
          <h1 className="read-title">{article.title}</h1>
          <p className="read-meta">
            {article.author && <span>By {article.author}</span>}
            <span>{formatDate(article.published_at)}</span>
            {minutes && <span>{minutes} min read</span>}
          </p>
        </header>
        {photo && lostPhoto !== photo && <div className="read-frame"><Photo src={photo} loading="eager" onError={() => setLostPhoto(photo)} /></div>}
        <div className="read-body" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
      <GuidePlants />
      <CommentSection articleId={article.id} />
    </>
  );
}

export default function ArticleDetails() {
  const { id } = useParams();
  const [result, setResult] = useState(null);

  const [tries, setTries] = useState(0);

  // A late reply for a page you already left is ignored.
  useEffect(() => {
    let current = true;
    getArticle(id).then((next) => { if (current) setResult({ ...next, id }); });
    return () => { current = false; };
  }, [id, tries]);

  const ready = result?.id === id;
  const found = ready && result.success && result.article?.title;
  const missing = ready && !found && (result.success || result.status === 404);
  return (
    <div className="bb-page bb-wrap read">
      {!ready && <StateMessage busy title="Fetching this guide" />}
      {ready && !found && (
        <StateMessage
          title={missing ? 'This guide is not here' : 'This guide could not load'}
          text={missing ? 'It may have been taken down or moved.' : result.error}
          action={missing ? { label: 'See all care guides', to: '/blog' } : { label: 'Try again', onClick: () => setTries(tries + 1) }}
        />
      )}
      {found && <Article key={id} article={result.article} />}
    </div>
  );
}
