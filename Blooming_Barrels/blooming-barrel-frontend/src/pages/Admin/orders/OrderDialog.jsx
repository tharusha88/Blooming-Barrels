import { useState } from 'react';
import { toast } from 'react-toastify';
import { setOrderStatus } from '../../../api/adminAPI';
import OrderLines from '../../../components/OrderLines';
import { reloadCatalogue } from '../../../hooks/useCatalogue';
import useFormSubmit from '../../../hooks/useFormSubmit';
import { formatPrice } from '../../../utils/format';
import { formatMoment } from '../../../utils/labels';
import AdminDialog from '../components/AdminDialog';
import AdminField from '../components/AdminField';
import FormActions from '../components/FormActions';
import { labelOf, STATUSES } from './orderStatus';
import './OrderDialog.css';

/** One order: what was bought, where it goes, and how far it is. */
export default function OrderDialog({ order, onClose, onSaved }) {
  const [status, setStatus] = useState(order.status);
  const closed = order.status === 'cancelled';
  const cancelling = status === 'cancelled' && !closed;

  const form = useFormSubmit(
    () => setOrderStatus(order.id, status),
    () => {
      toast.success(cancelling ? `Order ${order.id} cancelled` : `Order ${order.id} is now ${labelOf(status).toLowerCase()}`);
      if (cancelling) reloadCatalogue(); // Its items are for sale again.
      onSaved();
      onClose();
    },
  );

  const facts = [
    ['Placed', formatMoment(order.created_at)],
    ['Name', order.delivery_name || order.customer],
    ['Email', order.delivery_email || order.customer_email],
    ['Phone', order.delivery_phone || 'Not given'],
    ['Deliver to', order.delivery_address || 'No address was saved with this order'],
  ];

  return (
    <AdminDialog title={`Order ${order.id}`} onClose={onClose} wide>
      <dl className="order-facts">
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <div className="order-lines"><OrderLines items={order.items} /></div>
      <p className="order-total"><span>Total</span> {formatPrice(order.total)}</p>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <AdminField
          label="Status" as="select" value={status} disabled={closed} onChange={(event) => setStatus(event.target.value)}
          hint={closed ? 'This order was cancelled and its items went back into stock.' : cancelling ? 'The items go back into stock, and the order cannot be reopened.' : 'The customer sees this under their orders.'}
        >
          {!STATUSES.some(({ key }) => key === order.status) && <option value={order.status}>{labelOf(order.status)}</option>}
          {STATUSES.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
        </AdminField>
        <FormActions
          error={form.error} saving={form.saving} disabled={status === order.status} label={cancelling ? 'Cancel this order' : 'Save status'}
          savingLabel={cancelling ? 'Cancelling' : 'Saving'} cancelLabel="Close" onCancel={onClose}
        />
      </form>
    </AdminDialog>
  );
}
