import { toast } from 'react-toastify';
import useFormSubmit from '../../../hooks/useFormSubmit';
import { addComment } from '../../../utils/api';
import AdminDialog from '../components/AdminDialog';
import AdminField from '../components/AdminField';
import FormActions from '../components/FormActions';

/** Answers one reader. The reply appears under their comment, with the admin's own name. */
export default function ReplyDialog({ comment, onClose, onSaved }) {
  const form = useFormSubmit(
    async ({ content }) => (content ? addComment(comment.article_id, content, comment.id) : { success: false, error: 'Write a reply first.' }),
    () => {
      toast.success(`Reply to ${comment.user_name} posted`);
      onSaved();
      onClose();
    },
  );

  return (
    <AdminDialog title={`Reply to ${comment.user_name}`} onClose={onClose}>
      <blockquote className="comment-quote">{comment.content}</blockquote>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <AdminField label="Your reply" name="content" as="textarea" rows={4} maxLength={5000} autoFocus required />
        <FormActions error={form.error} saving={form.saving} label="Post reply" savingLabel="Posting" onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
