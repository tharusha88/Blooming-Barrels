import { toast } from 'react-toastify';
import useFormSubmit from '../../../hooks/useFormSubmit';
import { createUser } from '../../../utils/api';
import AdminDialog from './AdminDialog';
import AdminField from './AdminField';
import AdminNotice from './AdminNotice';
import FormActions from './FormActions';
import UserFields from './UserFields';

/** With only one role in `roles`, that role is already chosen. */
export default function AddUserForm({ title = 'Add user', roles, onClose, onUserAdded }) {
  const form = useFormSubmit(
    (values) => createUser({ ...values, role_id: Number(values.role_id), date_of_birth: values.date_of_birth || null }),
    (result, values) => {
      toast.success(`${values.first_name} ${values.last_name} added`);
      onUserAdded?.(result.data);
      onClose();
    },
  );

  return (
    <AdminDialog title={title} onClose={onClose}>
      <form className="admin-form" onSubmit={form.onSubmit}>
        {roles.length === 0 && <AdminNotice tone="error">The list of roles could not load, and every user needs one. Close this and reload the page.</AdminNotice>}
        <div className="admin-fields">
          <UserFields roles={roles} />
          <AdminField label="Password" name="password" type="password" minLength={6} autoComplete="new-password" hint="At least 6 characters." full required />
        </div>
        <FormActions error={form.error} saving={form.saving} label={title} savingLabel="Adding" disabled={roles.length === 0} onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
