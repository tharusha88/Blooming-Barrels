import { useState } from 'react';
import { toast } from 'react-toastify';
import { approveTask } from '../../../api/adminAPI';
import { formatPrice } from '../../../utils/format';
import { formatCount } from '../../../utils/labels';
import AdminTable from '../components/AdminTable';
import StatusTag from '../components/StatusTag';
import ProgressDialog from './ProgressDialog';

const isOpen = (task) => !['approved', 'cancelled'].includes(task.status);

const JOB = { key: 'title', title: 'Job', render: (task) => <>{task.title}{task.location && <span className="admin-cell-note">{task.location}</span>}</> };
const REST = [
  { key: 'assigned_to_name', title: 'Given to' },
  { key: 'status', title: 'Status', render: (task) => <StatusTag status={task.status} /> },
  { key: 'report', title: 'Report', render: (task) => task.report || 'None yet' },
  { key: 'percent', title: 'Done', numeric: true, render: (task) => `${formatCount(task.percent)}%` },
  { key: 'payment_amount', title: 'Pay', numeric: true, render: (task) => (task.payment_amount > 0 ? formatPrice(task.payment_amount) : 'Not set') },
];

/** Work given out, with progress and approval. `showJob` adds which request it belongs to. */
export default function TaskTable({ caption, tasks, busy, empty, showJob = false, onChanged }) {
  const [editing, setEditing] = useState(null);
  const [approvingId, setApprovingId] = useState(null);

  const approve = async (task) => {
    setApprovingId(task.id);
    const result = await approveTask(task.id);
    setApprovingId(null);
    if (!result.success) { toast.error(`The work was not approved. ${result.error}`); return; }
    toast.success(`Work by ${task.assigned_to_name} approved`);
    onChanged();
  };

  return (
    <>
      <AdminTable
        caption={caption} columns={showJob ? [JOB, ...REST] : REST} rows={tasks} busy={busy} empty={empty}
        actions={(task) => isOpen(task) && (
          <>
            <button type="button" className="admin-act" aria-label={`Update the work by ${task.assigned_to_name}`} onClick={() => setEditing(task)}>Update</button>
            <button type="button" className="admin-act" aria-label={`Approve the work by ${task.assigned_to_name}`} disabled={approvingId === task.id} onClick={() => approve(task)}>
              {approvingId === task.id ? 'Approving' : 'Approve'}
            </button>
          </>
        )}
      />
      {editing && <ProgressDialog task={editing} onClose={() => setEditing(null)} onSaved={onChanged} />}
    </>
  );
}
