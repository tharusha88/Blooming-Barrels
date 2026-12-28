import { toast } from 'react-toastify';
import useFormSubmit from '../../hooks/useFormSubmit';
import { changePassword } from '../../utils/api';
import AdminField from '../Admin/components/AdminField';
import FormActions from '../Admin/components/FormActions';

const SHORTEST = 6;

export default function ChangePassword({ email, onDone }) {
  const form = useFormSubmit(
    async ({ old_password, new_password, repeat_password }) => {
      if (new_password.length < SHORTEST) return { success: false, error: `Use at least ${SHORTEST} characters for the new password.` };
      if (new_password !== repeat_password) return { success: false, error: 'The two new passwords do not match. Type the new one again.' };
      return changePassword(old_password, new_password);
    },
    () => {
      toast.success('Your password is changed');
      onDone();
    },
  );

  return (
    <form className="admin-form" onSubmit={form.onSubmit}>
      {/* Lets a password manager know which account this is for. */}
      <input type="hidden" name="username" value={email || ''} autoComplete="username" />
      <div className="admin-fields">
        <AdminField label="Current password" name="old_password" type="password" autoComplete="current-password" full autoFocus required />
        <AdminField label="New password" name="new_password" type="password" autoComplete="new-password" minLength={SHORTEST} hint={`At least ${SHORTEST} characters.`} required />
        <AdminField label="Repeat new password" name="repeat_password" type="password" autoComplete="new-password" required />
      </div>
      <FormActions error={form.error} saving={form.saving} label="Change password" savingLabel="Changing" onCancel={onDone} />
    </form>
  );
}
