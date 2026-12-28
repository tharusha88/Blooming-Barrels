import { toLabel } from '../../../utils/labels';
import AdminField from './AdminField';

/** The questions shared by "Add user" and "Edit user". Field names match the users table. */
export default function UserFields({ user, roles }) {
  const roleId = user?.role_id ?? user?.role?.id ?? roles.find((role) => role.name === user?.role_name)?.id ?? (roles.length === 1 ? roles[0].id : '');
  return (
    <>
      <AdminField label="First name" name="first_name" defaultValue={user?.first_name || ''} autoComplete="off" required />
      <AdminField label="Last name" name="last_name" defaultValue={user?.last_name || ''} autoComplete="off" required />
      <AdminField label="Email" name="email" type="email" defaultValue={user?.email || ''} autoComplete="off" full required />
      {/* The key resets the choice once the roles arrive. Without roles the field is left out, so a save keeps the old role. */}
      <AdminField key={`role-${roles.length}`} label="Role" name="role_id" as="select" defaultValue={roleId} disabled={roles.length === 0} required>
        <option value="">Choose a role</option>
        {roles.map((role) => <option key={role.id} value={role.id}>{toLabel(role.name)}</option>)}
      </AdminField>
      <AdminField label="Phone (optional)" name="phone" type="tel" defaultValue={user?.phone || ''} autoComplete="off" />
      <AdminField label="Date of birth (optional)" name="date_of_birth" type="date" defaultValue={(user?.date_of_birth || '').slice(0, 10)} />
      <AdminField label="Address (optional)" name="address" as="textarea" rows={2} defaultValue={user?.address || ''} full />
    </>
  );
}
