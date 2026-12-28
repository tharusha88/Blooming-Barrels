import { useState } from 'react';
import { toast } from 'react-toastify';
import useRequest from '../../../hooks/useRequest';
import { deleteRole, getPermissions, getRoles } from '../../../utils/api';
import { countOf, formatCount, toLabel } from '../../../utils/labels';
import AddUserForm from './AddUserForm';
import AdminPage from './AdminPage';
import AdminTable from './AdminTable';
import ConfirmDialog from './ConfirmDialog';
import RequestState from './RequestState';
import RoleForm from './RoleForm';

// The site checks for these names when it decides who may open a page.
const BUILT_IN = new Set(['admin', 'administrator', 'registered_customer', 'garden_expert', 'gardening_team_member', 'gardening_team_manager']);

const COLUMNS = [
  { key: 'name', title: 'Role', render: (role) => toLabel(role.name) },
  { key: 'description', title: 'What it is for', render: (role) => role.description || 'No description' },
  { key: 'permission_count', title: 'Permissions', numeric: true, render: (role) => formatCount(role.permission_count) },
  { key: 'user_count', title: 'Users', numeric: true, render: (role) => formatCount(role.user_count) },
];

export default function RoleManagement() {
  const roles = useRequest(getRoles);
  const grouped = useRequest(getPermissions).data?.data?.grouped || {};
  const [dialog, setDialog] = useState(null); // { kind: 'add' | 'edit' | 'delete' | 'user', role }
  const close = () => setDialog(null);

  const removeRole = async () => {
    const result = await deleteRole(dialog.role.id);
    if (!result.success) return result;
    toast.success(`${toLabel(dialog.role.name)} deleted`);
    close();
    roles.reload();
    return result;
  };

  return (
    <AdminPage
      title="Roles" intro="Only admins can open this dashboard, and they can do everything in it."
      actions={(
        <>
          <button type="button" className="bb-btn bb-btn--quiet" disabled={roles.loading} onClick={() => setDialog({ kind: 'user' })}>Add user</button>
          <button type="button" className="bb-btn" onClick={() => setDialog({ kind: 'add' })}>Add role</button>
        </>
      )}
    >
      <RequestState request={roles} loading="Loading roles" failed="Roles could not load">
        {({ data }) => (
          <AdminTable
            caption="Roles" columns={COLUMNS} rows={data || []} busy={roles.loading} empty="There are no roles yet. Add the first one."
            actions={(role) => (
              <>
                <button type="button" className="admin-act" aria-label={`Edit ${toLabel(role.name)}`} onClick={() => setDialog({ kind: 'edit', role })}>Edit</button>
                {!BUILT_IN.has(role.name) && (
                  <button type="button" className="admin-act admin-act--danger" aria-label={`Delete ${toLabel(role.name)}`} onClick={() => setDialog({ kind: 'delete', role })}>Delete</button>
                )}
              </>
            )}
          />
        )}
      </RequestState>

      {dialog?.kind === 'user' && <AddUserForm roles={roles.data?.data || []} onClose={close} onUserAdded={roles.reload} />}
      {(dialog?.kind === 'add' || dialog?.kind === 'edit') && (
        <RoleForm role={dialog.role} locked={BUILT_IN.has(dialog.role?.name)} grouped={grouped} onClose={close} onSaved={roles.reload} />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${toLabel(dialog.role.name)}?`}
          text={Number(dialog.role.user_count) > 0
            ? `${countOf(dialog.role.user_count, 'user')} still ${Number(dialog.role.user_count) === 1 ? 'has' : 'have'} this role. Give them another role first.`
            : 'No one has this role, so no one loses access.'}
          confirmLabel="Delete role" busyLabel="Deleting role" blocked={Number(dialog.role.user_count) > 0} onConfirm={removeRole} onClose={close}
        />
      )}
    </AdminPage>
  );
}
