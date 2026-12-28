import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { deleteComment, getAllComments, setCommentStatus } from '../../../api/adminAPI';
import useRequest from '../../../hooks/useRequest';
import { countOf, formatMoment } from '../../../utils/labels';
import AdminPage from '../components/AdminPage';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import RequestState from '../components/RequestState';
import StatusTag from '../components/StatusTag';
import ReplyDialog from './ReplyDialog';
import './Comments.css';

const isVisible = (comment) => comment.status === 'visible';

const COLUMNS = [
  {
    key: 'content', title: 'Comment',
    render: (comment) => (
      <>
        <span className="comment-text">{comment.content}</span>
        <span className="admin-cell-note">{comment.parent_id ? 'Reply by' : 'By'} {comment.user_name}, {formatMoment(comment.created_at)}</span>
      </>
    ),
  },
  { key: 'article_title', title: 'Care guide', render: (comment) => <Link to={`/blog/${comment.article_id}`}>{comment.article_title}</Link> },
  { key: 'status', title: 'Status', render: (comment) => <StatusTag status={comment.status} /> },
];

export default function CommentsPage() {
  const comments = useRequest(getAllComments);
  const [params] = useSearchParams();
  const [dialog, setDialog] = useState(null); // { kind: 'reply' | 'delete', comment }
  const [changingId, setChangingId] = useState(null);
  const guideId = Number(params.get('guide')) || null;
  const close = () => setDialog(null);

  const toggle = async (comment) => {
    setChangingId(comment.id);
    const result = await setCommentStatus(comment.id, isVisible(comment) ? 'hidden' : 'visible');
    setChangingId(null);
    if (!result.success) { toast.error(`The comment was not changed. ${result.error}`); return; }
    toast.success(isVisible(comment) ? 'Comment hidden from the site' : 'Comment shown on the site');
    comments.reload();
  };

  const removeComment = async () => {
    const result = await deleteComment(dialog.comment.id);
    if (!result.success) return result;
    toast.success('Comment deleted');
    close();
    comments.reload();
    return result;
  };

  return (
    <AdminPage title="Comments" intro="What readers wrote under the care guides, newest first.">
      <RequestState request={comments} loading="Loading comments" failed="Comments could not load">
        {({ rows: all }) => {
          const shown = guideId ? all.filter((comment) => comment.article_id === guideId) : all;
          const repliesTo = (comment) => all.filter((other) => other.parent_id === comment.id).length;
          return (
            <>
              {guideId && <p className="comment-filter">{countOf(shown.length, 'comment')} on one guide. <Link to="/admin/comments">Show comments on every guide</Link></p>}
              <AdminTable
                caption="Comments" columns={COLUMNS} rows={shown} busy={comments.loading} empty={guideId ? 'No one has commented on this guide yet.' : 'No one has commented yet.'}
                actions={(comment) => (
                  <>
                    {isVisible(comment) && <button type="button" className="admin-act" aria-label={`Reply to ${comment.user_name}`} onClick={() => setDialog({ kind: 'reply', comment })}>Reply</button>}
                    <button type="button" className="admin-act" aria-label={`${isVisible(comment) ? 'Hide' : 'Show'} the comment by ${comment.user_name}`} disabled={changingId === comment.id} onClick={() => toggle(comment)}>{isVisible(comment) ? 'Hide' : 'Show'}</button>
                    <button type="button" className="admin-act admin-act--danger" aria-label={`Delete the comment by ${comment.user_name}`} onClick={() => setDialog({ kind: 'delete', comment })}>Delete</button>
                  </>
                )}
              />
              {dialog?.kind === 'reply' && <ReplyDialog comment={dialog.comment} onClose={close} onSaved={comments.reload} />}
              {dialog?.kind === 'delete' && (
                <ConfirmDialog
                  title="Delete this comment?" confirmLabel="Delete comment" busyLabel="Deleting comment" onConfirm={removeComment} onClose={close}
                  text={repliesTo(dialog.comment) > 0
                    ? `${countOf(repliesTo(dialog.comment), 'reply', 'replies')} under it will be deleted too. To keep it out of sight without deleting it, hide it instead.`
                    : 'It is removed for good. To keep it out of sight without deleting it, hide it instead.'}
                />
              )}
            </>
          );
        }}
      </RequestState>
    </AdminPage>
  );
}
