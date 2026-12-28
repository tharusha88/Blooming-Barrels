import { useState } from 'react';
import { toast } from 'react-toastify';
import { saveLayout } from '../../../api/adminAPI';
import useFormSubmit from '../../../hooks/useFormSubmit';
import AdminDialog from '../components/AdminDialog';
import AdminField from '../components/AdminField';
import FormActions from '../components/FormActions';
import PictureField from '../components/PictureField';

/** Adds a garden layout, or edits `layout` when one is given. */
export default function LayoutForm({ layout, onClose, onSaved }) {
  const [uploading, setUploading] = useState(false);
  const form = useFormSubmit(
    (values) => saveLayout(layout?.id, values),
    (_result, { title }) => {
      toast.success(layout ? `Changes to ${title} saved` : `${title} added`);
      onSaved();
      onClose();
    },
  );

  return (
    <AdminDialog title={layout ? `Edit ${layout.title}` : 'Add layout'} onClose={onClose} wide>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <PictureField label="Photo" name="cover_image" value={layout?.cover_image} wide onBusy={setUploading} />
        <div className="admin-fields">
          <AdminField label="Name" name="title" defaultValue={layout?.title || ''} maxLength={255} autoComplete="off" full required />
          <AdminField label="Description" name="description" as="textarea" rows={3} defaultValue={layout?.description || ''} maxLength={2000} full />
          <AdminField label="Style" name="style" defaultValue={layout?.style || ''} maxLength={100} autoComplete="off" hint="For example Modern or Cottage." />
          <AdminField label="Sunlight" name="sunlight" defaultValue={layout?.sunlight || ''} maxLength={100} autoComplete="off" hint="For example Full sun." />
          <AdminField label="Size" name="size_label" defaultValue={layout?.size_label || ''} maxLength={100} autoComplete="off" />
          <AdminField label="Budget" name="budget_label" defaultValue={layout?.budget_label || ''} maxLength={100} autoComplete="off" />
        </div>
        <FormActions error={form.error} saving={form.saving} disabled={uploading} label={layout ? 'Save changes' : 'Add layout'} onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
