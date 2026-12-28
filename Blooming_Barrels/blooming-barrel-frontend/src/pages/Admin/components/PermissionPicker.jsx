import { toLabel } from '../../../utils/labels';
import AdminNotice from './AdminNotice';
import './RoleManagement.css';

const idOf = (permission) => Number(typeof permission === 'object' ? permission.id : permission);

/** Check boxes named "permission", grouped the way the server groups them. */
export default function PermissionPicker({ grouped, chosen, available }) {
  const groups = Object.entries(grouped);
  if (!available) return <AdminNotice>The server does not say which permissions this role has, so they cannot be changed here.</AdminNotice>;
  if (groups.length === 0) return <AdminNotice>The list of permissions could not load, so saving leaves them as they are. Open this again later to choose them.</AdminNotice>;

  const chosenIds = new Set(chosen.map(idOf));
  return (
    <div className="admin-permissions">
      {groups.map(([category, permissions]) => (
        <fieldset key={category} className="admin-permission-group">
          <legend>{toLabel(category)}</legend>
          {permissions.map((permission) => (
            <label key={permission.id} className="admin-permission">
              <input type="checkbox" name="permission" value={permission.id} defaultChecked={chosenIds.has(Number(permission.id))} />
              <span>
                {toLabel(permission.name)}
                {permission.description && <span className="admin-permission-note">{permission.description}</span>}
              </span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
