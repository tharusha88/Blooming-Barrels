import { toast } from 'react-toastify';
import { updateServiceRequest } from '../../../api/adminAPI';
import useFormSubmit from '../../../hooks/useFormSubmit';
import { formatDate } from '../../../utils/format';
import AdminDialog from '../components/AdminDialog';
import AdminField from '../components/AdminField';
import FormActions from '../components/FormActions';

export default function PlanDialog({ request, onClose, onSaved }) {
  const form = useFormSubmit(
    (values) => updateServiceRequest(request.id, values),
    () => {
      toast.success(`Plan for "${request.title}" saved`);
      onSaved();
      onClose();
    },
  );

  return (
    <AdminDialog title={`Plan "${request.title}"`} onClose={onClose}>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <AdminField
          label="Date and time of the visit" name="schedule" type="datetime-local" defaultValue={(request.schedule || '').replace(' ', 'T').slice(0, 16)}
          hint={request.preferred_date ? `The customer asked for ${formatDate(request.preferred_date)}.` : 'The customer did not ask for a date.'}
        />
        <AdminField label="Priority" name="priority" as="select" defaultValue={request.priority || 'normal'}>
          <option value="low">Low</option>
          <option value="normal">Normal</option>
          <option value="high">High</option>
        </AdminField>
        <FormActions error={form.error} saving={form.saving} label="Save plan" onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
