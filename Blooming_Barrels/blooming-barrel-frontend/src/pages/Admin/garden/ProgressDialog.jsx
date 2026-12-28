import { toast } from 'react-toastify';
import { updateTask } from '../../../api/adminAPI';
import useFormSubmit from '../../../hooks/useFormSubmit';
import AdminDialog from '../components/AdminDialog';
import AdminField from '../components/AdminField';
import FormActions from '../components/FormActions';

/** What the person on the job reported, how far they are, and what it pays. */
export default function ProgressDialog({ task, onClose, onSaved }) {
  const form = useFormSubmit(
    (values) => updateTask(task.id, { ...values, payment_amount: values.payment_amount || 0 }),
    () => {
      toast.success(`Work by ${task.assigned_to_name} updated`);
      onSaved();
      onClose();
    },
  );

  return (
    <AdminDialog title={`Work by ${task.assigned_to_name}`} onClose={onClose}>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <div className="admin-fields">
          <AdminField label="Percent done" name="percent" type="number" min="0" max="100" step="1" inputMode="numeric" defaultValue={task.percent} required />
          <AdminField label="Pay in rupees" name="payment_amount" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={task.payment_amount || ''} />
          <AdminField label="Report (optional)" name="report" as="textarea" rows={4} defaultValue={task.report || ''} maxLength={5000} full />
        </div>
        <FormActions error={form.error} saving={form.saving} label="Save changes" onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
