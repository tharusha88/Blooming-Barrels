import { toast } from 'react-toastify';
import useFormSubmit from '../../../hooks/useFormSubmit';
import { updateUser } from '../../../utils/api';
import { fullName } from '../../../utils/labels';
import AdminDialog from './AdminDialog';
import FormActions from './FormActions';
import UserFields from './UserFields';

export default function EditUserForm({ user, roles, onClose, onSaved }) {
  const form = useFormSubmit(
    ({ role_id, ...values }) => updateUser(user.id, {
      ...values,
      date_of_birth: values.date_of_birth || null,
      ...(role_id ? { role_id: Number(role_id) } : {}),
    }),
    (_result, values) => {
      toast.success(`Changes to ${values.first_name} ${values.last_name} saved`);
      onSaved();
      onClose();
    },
  );

  return (
    <AdminDialog title={`Edit ${fullName(user)}`} onClose={onClose}>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <div className="admin-fields"><UserFields user={user} roles={roles} /></div>
        <FormActions error={form.error} saving={form.saving} label="Save changes" onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
