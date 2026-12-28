import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { addComment, getComments } from '../utils/api';
import { formatDate } from '../utils/format';
import './comment-section.css';

function Thread({ comments, parentId = null }) {
  const here = comments.filter((comment) => Number(comment.parent_id || 0) === Number(parentId || 0));
  if (here.length === 0) return null;
  return (
    <ul className={parentId ? 'talk-replies' : 'talk-list'}>
      {here.map((comment) => (
        <li key={comment.id} className="talk-item">
          <p className="talk-who"><strong>{comment.user_name || 'Reader'}</strong> <span>{formatDate(comment.created_at)}</span></p>
          <p className="talk-text">{comment.content}</p>
          <Thread comments={comments} parentId={comment.id} />
        </li>
      ))}
    </ul>
  );
}

export default function CommentSection({ articleId }) {
  const { isLoggedIn } = useAuth();
  const { pathname } = useLocation();
  const [comments, setComments] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let current = true;
    getComments(articleId).then((result) => {
      if (!current) return;
      if (result.success) {
        // Keep anything posted while the list was still loading.
        setComments((before) => [...new Map([...result.comments, ...before].map((comment) => [String(comment.id), comment])).values()]
          .sort((a, b) => Number(b.id) - Number(a.id)));
      }
      else setLoadError(result.error);
    });
    return () => { current = false; };
  }, [articleId]);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) { setError('Write something first.'); return; }
    setSending(true);
    const result = await addComment(articleId, content.trim());
    setSending(false);
    if (!result.success) { setError(result.error); return; }
    setComments((before) => [result.comment, ...before]);
    setContent('');
    setError('');
  };

  return (
    <section className="talk" aria-labelledby="talk-title">
      <h2 id="talk-title" className="talk-title">Comments</h2>
      {isLoggedIn ? (
        <form className="talk-form" onSubmit={onSubmit}>
          <label className="bb-label" htmlFor="talk-content">Add a comment</label>
          <textarea id="talk-content" className="bb-input" rows={3} value={content} onChange={(event) => { setContent(event.target.value); setError(''); }} />
          {error && <p className="bb-error" role="alert">{error}</p>}
          <button type="submit" className="bb-btn bb-btn--leaf" disabled={sending}>{sending ? 'Posting' : 'Post comment'}</button>
        </form>
      ) : (
        <p><Link to="/login" state={{ from: pathname }}>Sign in</Link> to join in.</p>
      )}
      {loadError ? <p className="talk-none">{loadError}</p> : comments.length === 0 && <p className="talk-none">No comments yet.</p>}
      <Thread comments={comments} />
    </section>
  );
}
