import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../../context/useAuth';
import useRequest from '../../../hooks/useRequest';
import { deleteUser, getRoles, getUsers } from '../../../utils/api';
import { formatDate } from '../../../utils/format';
import { countOf, fullName, toLabel } from '../../../utils/labels';
import AddUserForm from './AddUserForm';
import AdminPage from './AdminPage';
import AdminTable from './AdminTable';
import ConfirmDialog from './ConfirmDialog';
import EditUserForm from './EditUserForm';
import Pagination from './Pagination';
import RequestState from './RequestState';
import SearchBar from './SearchBar';

const PER_PAGE = 10;
const COLUMNS = [
  { key: 'name', title: 'Name', render: (user) => fullName(user) || 'No name' },
  { key: 'email', title: 'Email' },
  { key: 'role', title: 'Role', render: (user) => toLabel(user.role_name || user.role?.name || user.role) || 'None' },
  { key: 'created_at', title: 'Joined', render: (user) => formatDate(user.created_at) || 'Unknown' },
];

export default function UserManagement() {
  const { user: me } = useAuth();
  const [query, setQuery] = useState({ page: 1, search: '' });
  const [dialog, setDialog] = useState(null); // { kind: 'add' | 'edit' | 'delete', user }
  const { page, search } = query;

  const load = useCallback(() => getUsers({ page, perPage: PER_PAGE, search }), [page, search]);
  const users = useRequest(load);
  const roleList = useRequest(getRoles);
  const roles = roleList.data?.data || [];
  const onSearch = useCallback((words) => setQuery((before) => (before.search === words ? before : { page: 1, search: words })), []);
  const close = () => setDialog(null);

  const removeUser = async () => {
    const result = await deleteUser(dialog.user.id);
    if (!result.success) return result;
    toast.success(`${fullName(dialog.user)} deleted`);
    close();
    if (page > 1 && users.data.data.users.length === 1) setQuery({ page: page - 1, search });
    else users.reload();
    return result;
  };

  return (
    <AdminPage
      title="Users"
      actions={<button type="button" className="bb-btn" disabled={roleList.loading} onClick={() => setDialog({ kind: 'add' })}>Add user</button>}
    >
      <div className="admin-toolbar"><SearchBar label="Search by name or email" onSearch={onSearch} delay={300} /></div>

      <RequestState request={users} loading="Loading users" failed="Users could not load">
        {({ data }) => (
          <>
            <AdminTable
              caption="Users" columns={COLUMNS} rows={data?.users || []} busy={users.loading}
              empty={search ? `No one matches "${search}". Try part of a name or email.` : 'There are no users yet. Add the first one.'}
              actions={(user) => (
                <>
                  <button type="button" className="admin-act" aria-label={`Edit ${fullName(user)}`} onClick={() => setDialog({ kind: 'edit', user })}>Edit</button>
                  {Number(user.id) !== Number(me?.id) && (
                    <button type="button" className="admin-act admin-act--danger" aria-label={`Delete ${fullName(user)}`} onClick={() => setDialog({ kind: 'delete', user })}>Delete</button>
                  )}
                </>
              )}
            />
            <Pagination
              page={page} totalPages={data?.pagination?.totalPages || 1} busy={users.loading}
              summary={countOf(data?.pagination?.total ?? data?.users?.length, 'user')}
              onChange={(next) => setQuery({ page: next, search })}
            />
          </>
        )}
      </RequestState>

      {dialog?.kind === 'add' && <AddUserForm roles={roles} onClose={close} onUserAdded={users.reload} />}
      {dialog?.kind === 'edit' && <EditUserForm user={dialog.user} roles={roles} onClose={close} onSaved={users.reload} />}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${fullName(dialog.user)}?`} text={`${dialog.user.email} will no longer be able to sign in.`}
          confirmLabel="Delete user" busyLabel="Deleting user" onConfirm={removeUser} onClose={close}
        />
      )}
    </AdminPage>
  );
}
