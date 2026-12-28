import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { getTasks, updateServiceRequest } from '../../../api/adminAPI';
import useRequest from '../../../hooks/useRequest';
import { formatDate } from '../../../utils/format';
import { formatMoment, toLabel } from '../../../utils/labels';
import AdminCard from '../components/AdminCard';
import ConfirmDialog from '../components/ConfirmDialog';
import RequestState from '../components/RequestState';
import StatusTag from '../components/StatusTag';
import AssignDialog from './AssignDialog';
import PlanDialog from './PlanDialog';
import TaskTable from './TaskTable';

/** One booking: what the customer asked for, the visit, and the work given out for it. */
export default function RequestDetail({ request, members, onChanged }) {
  const load = useCallback(() => getTasks(request.id), [request.id]);
  const tasks = useRequest(load);
  const [dialog, setDialog] = useState(null); // 'assign' | 'plan' | 'cancel'
  const [reopening, setReopening] = useState(false);
  const cancelled = request.status === 'cancelled';
  const close = () => setDialog(null);
  const refresh = () => { tasks.reload(); onChanged(); };

  const cancelRequest = async () => {
    const result = await updateServiceRequest(request.id, { status: 'cancelled' });
    if (!result.success) return result;
    toast.success(`"${request.title}" cancelled`);
    close();
    refresh();
    return result;
  };

  const reopen = async () => {
    setReopening(true);
    const result = await updateServiceRequest(request.id, { status: 'queued' });
    setReopening(false);
    if (!result.success) { toast.error(`The request was not opened. ${result.error}`); return; }
    toast.success(`"${request.title}" is open again`);
    refresh();
  };

  const facts = [
    ['Status', <StatusTag key="status" status={request.status} />],
    ['Visit', formatMoment(request.schedule) || 'Not planned yet'],
    ['Priority', toLabel(request.priority) || 'Normal'],
    ['Customer', request.requested_by_name || 'Unknown'],
    ['Phone', request.requested_by_phone || 'Not given'],
    ['Where', request.location || 'No address given'],
    ['Preferred date', formatDate(request.preferred_date) || 'None asked for'],
    ['Received', formatDate(request.created_at) || 'Unknown'],
  ];

  return (
    <div className="garden-detail">
      <section aria-labelledby="garden-request-title">
        <h2 id="garden-request-title" className="garden-heading">{request.title}</h2>
        <dl className="garden-facts">
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="garden-description">{request.description || 'The customer did not add a description.'}</p>
        <div className="admin-form-actions">
          {cancelled ? (
            <button type="button" className="bb-btn" disabled={reopening} onClick={reopen}>Open this request again</button>
          ) : (
            <>
              <button type="button" className="bb-btn" onClick={() => setDialog('assign')}>Assign to someone</button>
              <button type="button" className="bb-btn bb-btn--quiet" onClick={() => setDialog('plan')}>Plan the visit</button>
              {request.status !== 'completed' && <button type="button" className="bb-btn bb-btn--quiet garden-cancel" onClick={() => setDialog('cancel')}>Cancel request</button>}
            </>
          )}
        </div>
      </section>

      <AdminCard title="Work on this request">
        <RequestState request={tasks} loading="Loading the work" failed="The work could not load">
          {({ rows }) => <TaskTable caption="Work on this request" tasks={rows} busy={tasks.loading} empty="No one is working on this yet." onChanged={refresh} />}
        </RequestState>
      </AdminCard>

      {dialog === 'assign' && <AssignDialog request={request} members={members} onClose={close} onAssigned={refresh} />}
      {dialog === 'plan' && <PlanDialog request={request} onClose={close} onSaved={onChanged} />}
      {dialog === 'cancel' && (
        <ConfirmDialog
          title={`Cancel "${request.title}"?`} text="Unfinished work on it stops, and the people doing it are free for other jobs. You can open the request again later."
          confirmLabel="Cancel request" busyLabel="Cancelling" cancelLabel="Keep request" onConfirm={cancelRequest} onClose={close}
        />
      )}
    </div>
  );
}
