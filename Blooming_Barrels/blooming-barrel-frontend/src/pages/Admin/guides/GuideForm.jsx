import { useState } from 'react';
import { toast } from 'react-toastify';
import { saveGuide } from '../../../api/adminAPI';
import useFormSubmit from '../../../hooks/useFormSubmit';
import AdminField from '../components/AdminField';
import AdminNotice from '../components/AdminNotice';
import PictureField from '../components/PictureField';

/** `onSaved({ id, finished })` says which guide was saved, and whether the writer is done or still working on it. */
export default function GuideForm({ guide, categories, categoriesError, onSaved }) {
  const [uploading, setUploading] = useState(false);
  const live = guide?.status === 'published';

  const form = useFormSubmit(
    async (values) => {
      if (!values.title || !values.content) return { success: false, error: 'A guide needs a title and some text before it can be saved.' };
      return saveGuide(guide?.id, values);
    },
    (result, { title, status }) => {
      const done = status !== 'published' ? 'saved as a draft' : live ? 'saved' : 'published';
      toast.success(`"${title}" ${done}`);
      onSaved({ id: result.id, finished: status !== (guide?.status ?? 'draft') });
    },
  );
  const waiting = form.saving || uploading;

  return (
    <form className="admin-form" onSubmit={form.onSubmit}>
      <AdminField label="Title" name="title" defaultValue={guide?.title || ''} maxLength={255} autoComplete="off" required />
      {categoriesError && <AdminNotice tone="error">Categories could not load, so the category stays as it is. {categoriesError}</AdminNotice>}
      <AdminField label="Category" name="category_id" as="select" defaultValue={guide?.category_id ?? ''} disabled={categories.length === 0} required>
        <option value="">Choose a category</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </AdminField>
      <PictureField label="Photo (optional)" name="featured_image" value={guide?.featured_image} wide onBusy={setUploading} />
      <AdminField label="Summary (optional)" name="excerpt" as="textarea" rows={3} defaultValue={guide?.excerpt || ''} hint="One or two sentences, shown in the list of care guides." />
      <AdminField label="Guide" name="content" as="textarea" className="bb-input guide-content" rows={18} defaultValue={guide?.content || ''} hint="Each new line starts a new paragraph. HTML headings, lists and links also work." required />

      {form.error && <AdminNotice tone="error">{form.error}</AdminNotice>}
      <div className="admin-form-actions">
        {live ? (
          <>
            <button type="submit" name="status" value="published" className="bb-btn" disabled={waiting}>Save changes</button>
            <button type="submit" name="status" value="draft" className="bb-btn bb-btn--quiet" disabled={waiting}>Take offline and keep as a draft</button>
          </>
        ) : (
          <>
            <button type="submit" name="status" value="published" className="bb-btn" disabled={waiting}>Publish</button>
            <button type="submit" name="status" value="draft" className="bb-btn bb-btn--quiet" disabled={waiting}>Save draft</button>
          </>
        )}
        {form.saving && <p role="status">Saving</p>}
      </div>
    </form>
  );
}
