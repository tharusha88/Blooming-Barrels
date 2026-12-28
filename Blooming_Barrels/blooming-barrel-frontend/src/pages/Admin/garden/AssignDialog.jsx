import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { assignTask } from '../../../api/adminAPI';
import useFormSubmit from '../../../hooks/useFormSubmit';
import { fullName, isFree } from '../../../utils/labels';
import AdminDialog from '../components/AdminDialog';
import AdminField from '../components/AdminField';
import FormActions from '../components/FormActions';

/** Gives one request to one team member who is free. */
export default function AssignDialog({ request, members, onClose, onAssigned }) {
  const anyoneFree = members.some(isFree);
  const form = useFormSubmit(
    ({ member, payment }) => (member
      ? assignTask(request.id, Number(member), payment || 0)
      : { success: false, error: 'Choose who should do this work.' }),
    (_result, { member }) => {
      toast.success(`"${request.title}" given to ${fullName(members.find((person) => Number(person.id) === Number(member)))}`);
      onAssigned();
      onClose();
    },
  );

  return (
    <AdminDialog title={`Assign "${request.title}"`} onClose={onClose}>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <fieldset className="garden-choices">
          <legend>Who should do this work?</legend>
          {members.length === 0 && <p>No one is on the team yet. Add people under <Link to="/admin/team">Team and tasks</Link>.</p>}
          {members.length > 0 && !anyoneFree && <p>Everyone is on a job. Approve finished work to free someone up.</p>}
          {members.map((member) => (
            <label key={member.id} className="garden-choice">
              <input type="radio" name="member" value={member.id} disabled={!isFree(member)} />
              <span>{fullName(member)}</span>
              {!isFree(member) && <span className="garden-choice-note">On a job</span>}
            </label>
          ))}
        </fieldset>
        {anyoneFree && <AdminField label="Pay for this job in rupees (optional)" name="payment" type="number" min="0" step="0.01" inputMode="decimal" />}
        <FormActions error={form.error} saving={form.saving} label="Assign work" savingLabel="Assigning" disabled={!anyoneFree} onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
