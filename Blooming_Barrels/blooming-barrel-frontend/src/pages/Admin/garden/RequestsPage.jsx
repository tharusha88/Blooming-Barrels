import { useState } from 'react';
import { getServiceRequests, getTeamMembers } from '../../../api/adminAPI';
import useRequest from '../../../hooks/useRequest';
import AdminPage from '../components/AdminPage';
import RequestState from '../components/RequestState';
import RequestDetail from './RequestDetail';
import RequestList from './RequestList';
import './Garden.css';

const loadRequests = async () => {
  const [requests, members] = await Promise.all([getServiceRequests(), getTeamMembers()]);
  if (!requests.success) return requests;
  if (!members.success) return members;
  return { success: true, requests: requests.rows, members: members.rows };
};

export default function RequestsPage() {
  const all = useRequest(loadRequests);
  const [selectedId, setSelectedId] = useState(null);

  return (
    <AdminPage title="Garden requests" intro="Garden builds that customers booked. Pick one to plan the visit and give the work to someone.">
      <RequestState request={all} loading="Loading requests" failed="Requests could not load">
        {({ requests, members }) => {
          if (requests.length === 0) return <p className="admin-table-empty">No requests yet. They appear here when a customer books a build on the Garden design page.</p>;
          const selected = requests.find((request) => request.id === selectedId) || requests[0];
          return (
            <div className="garden-board" aria-busy={all.loading}>
              <RequestList requests={requests} selectedId={selected.id} onSelect={setSelectedId} />
              <RequestDetail key={selected.id} request={selected} members={members} onChanged={all.reload} />
            </div>
          );
        }}
      </RequestState>
    </AdminPage>
  );
}
