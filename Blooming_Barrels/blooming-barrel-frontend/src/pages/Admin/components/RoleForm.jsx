import { toast } from 'react-toastify';
import useFormSubmit from '../../../hooks/useFormSubmit';
import { createRole, updateRole } from '../../../utils/api';
import { toLabel } from '../../../utils/labels';
import { roleName } from '../../../utils/roles';
import AdminDialog from './AdminDialog';
import AdminField from './AdminField';
import AdminNotice from './AdminNotice';
import FormActions from './FormActions';
import PermissionPicker from './PermissionPicker';

/** Adds a role, or edits `role` when one is given. `locked` keeps the name of a role the site depends on. */
export default function RoleForm({ role, locked, grouped, onClose, onSaved }) {
  const isAdmin = role ? roleName({ role: role.name }) === 'admin' : false;
  const canPick = !isAdmin && (!role || Array.isArray(role.permissions));
  const form = useFormSubmit(
    (values, data) => {
      const details = { name: role && locked ? role.name : values.name, description: values.description };
      // Without the check boxes on screen, an empty list would take every permission away.
      if (canPick && Object.keys(grouped).length > 0) details.permissions = data.getAll('permission').map(Number);
      return role ? updateRole(role.id, details) : createRole(details);
    },
    (_result, values) => {
      toast.success(role ? `Changes to ${toLabel(role.name)} saved` : `${toLabel(values.name)} added`);
      onSaved();
      onClose();
    },
  );

  return (
    <AdminDialog title={role ? `Edit ${toLabel(role.name)}` : 'Add role'} onClose={onClose} wide>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <div className="admin-fields">
          <AdminField
            label="Name" name="name" defaultValue={role?.name || ''} maxLength={50} autoComplete="off" full required disabled={Boolean(role) && locked}
            hint={locked ? 'The site looks this role up by name, so the name stays as it is.' : 'For example nursery_assistant.'}
          />
          <AdminField label="Description (optional)" name="description" as="textarea" rows={2} defaultValue={role?.description || ''} full />
        </div>
        {isAdmin
          ? <AdminNotice>Admins always hold every permission, so there is nothing to choose here.</AdminNotice>
          : <PermissionPicker grouped={grouped} chosen={role?.permissions || []} available={canPick} />}
        <FormActions error={form.error} saving={form.saving} label={role ? 'Save changes' : 'Add role'} savingLabel={role ? 'Saving' : 'Adding role'} onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
