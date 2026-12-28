import { toast } from 'react-toastify';
import useFormSubmit from '../hooks/useFormSubmit';
import { updateOwnProfile } from '../utils/api';
import AdminField from './Admin/components/AdminField';
import FormActions from './Admin/components/FormActions';

/** Changes the signed-in person's own details. The email is their sign-in name, so it is shown but not changed. */
export default function EditProfile({ user, onSaved, onCancel }) {
  const form = useFormSubmit(
    (values) => updateOwnProfile({ ...values, date_of_birth: values.date_of_birth || null }),
    (result) => {
      toast.success('Your details are saved');
      onSaved(result.user);
    },
  );

  return (
    <form className="admin-form" onSubmit={form.onSubmit}>
      <div className="admin-fields">
        <AdminField label="First name" name="first_name" defaultValue={user.first_name || ''} autoComplete="given-name" maxLength={100} autoFocus required />
        <AdminField label="Last name" name="last_name" defaultValue={user.last_name || ''} autoComplete="family-name" maxLength={100} required />
        <AdminField label="Phone (optional)" name="phone" type="tel" defaultValue={user.phone || ''} autoComplete="tel" maxLength={20} />
        <AdminField label="Date of birth (optional)" name="date_of_birth" type="date" defaultValue={(user.date_of_birth || '').slice(0, 10)} autoComplete="bday" />
        <AdminField label="Address (optional)" name="address" as="textarea" rows={2} defaultValue={user.address || ''} autoComplete="street-address" full />
        <AdminField label="Email" type="email" defaultValue={user.email || ''} readOnly full hint="You sign in with this address, so it cannot be changed here." />
      </div>
      <FormActions error={form.error} saving={form.saving} label="Save changes" onCancel={onCancel} />
    </form>
  );
}
