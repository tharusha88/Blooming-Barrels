import { useState } from 'react';
import { getTasks, getTeamMembers } from '../../../api/adminAPI';
import useRequest from '../../../hooks/useRequest';
import { getRoles } from '../../../utils/api';
import { formatPrice } from '../../../utils/format';
import { formatCount, fullName, isFree } from '../../../utils/labels';
import AddUserForm from '../components/AddUserForm';
import AdminCard from '../components/AdminCard';
import AdminPage from '../components/AdminPage';
import AdminTable from '../components/AdminTable';
import RequestState from '../components/RequestState';
import StatusTag from '../components/StatusTag';
import ViewTabs from '../components/ViewTabs';
import TaskTable from './TaskTable';

const MEMBER = 'gardening_team_member';
const loadTeam = async () => {
  const [members, tasks] = await Promise.all([getTeamMembers(), getTasks()]);
  if (!members.success) return members;
  if (!tasks.success) return tasks;
  return { success: true, members: members.rows, tasks: tasks.rows };
};

const VIEWS = [
  { key: 'open', label: 'To do', keep: (task) => !['approved', 'cancelled'].includes(task.status), empty: 'Nothing to do right now. Work shows here once you assign a garden request.' },
  { key: 'approved', label: 'Approved', keep: (task) => task.status === 'approved', empty: 'No finished work has been approved yet.' },
  { key: 'cancelled', label: 'Cancelled', keep: (task) => task.status === 'cancelled', empty: 'No work has been cancelled.' },
];

const COLUMNS = [
  { key: 'name', title: 'Name', render: (member) => <>{fullName(member)}<span className="admin-cell-note">{member.email}</span></> },
  { key: 'phone', title: 'Phone', render: (member) => member.phone || 'Not given' },
  { key: 'state', title: 'Now', render: (member) => <StatusTag status={isFree(member) ? 'available' : 'busy'} label={isFree(member) ? 'Free' : 'On a job'} /> },
  { key: 'jobs', title: 'Jobs approved', numeric: true, render: (member) => formatCount(member.jobs) },
  { key: 'earned', title: 'Pay earned', numeric: true, render: (member) => formatPrice(member.earned) },
];

/** Adds up each person's approved work. */
const withPay = (members, tasks) => members.map((member) => {
  const done = tasks.filter((task) => task.status === 'approved' && Number(task.assigned_to_user_id) === Number(member.id));
  return { ...member, jobs: done.length, earned: done.reduce((sum, task) => sum + task.payment_amount, 0) };
});

export default function TeamPage() {
  const team = useRequest(loadTeam);
  const roles = useRequest(getRoles).data?.data || [];
  const [viewKey, setViewKey] = useState('open');
  const [adding, setAdding] = useState(false);
  const view = VIEWS.find(({ key }) => key === viewKey);

  return (
    <AdminPage title="Team and tasks" actions={<button type="button" className="bb-btn" onClick={() => setAdding(true)}>Add team member</button>}>
      <RequestState request={team} loading="Loading the team" failed="The team could not load">
        {({ members, tasks }) => (
          <>
            <AdminCard title="Gardening team">
              <AdminTable caption="Gardening team" columns={COLUMNS} rows={withPay(members, tasks)} busy={team.loading} empty="No one is on the team yet. Add the people who build gardens for customers." />
            </AdminCard>
            <AdminCard title="Tasks">
              <ViewTabs label="Which tasks to show" current={viewKey} onChange={setViewKey} views={VIEWS.map((each) => ({ ...each, count: tasks.filter(each.keep).length }))} />
              <TaskTable caption="Tasks" tasks={tasks.filter(view.keep)} busy={team.loading} empty={view.empty} showJob onChanged={team.reload} />
            </AdminCard>
          </>
        )}
      </RequestState>
      {adding && <AddUserForm title="Add team member" roles={roles.filter((role) => role.name === MEMBER)} onClose={() => setAdding(false)} onUserAdded={team.reload} />}
    </AdminPage>
  );
}
