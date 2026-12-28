import { useState } from 'react';
import { toast } from 'react-toastify';
import { deleteLayout } from '../../../api/adminAPI';
import Photo from '../../../components/Photo';
import useRequest from '../../../hooks/useRequest';
import { getDesignTemplates } from '../../../utils/api';
import AdminPage from '../components/AdminPage';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import RequestState from '../components/RequestState';
import LayoutForm from './LayoutForm';
import '../components/ProductCell.css';

const COLUMNS = [
  {
    key: 'title', title: 'Layout',
    render: (layout) => (
      <span className="product-cell">
        <span className="product-cell-frame product-cell-frame--wide"><Photo src={layout.cover_image.replace(/^(\/images\/layouts\/.+)\.webp$/, '$1-small.webp')} /></span>
        {layout.title}
      </span>
    ),
  },
  { key: 'style', title: 'Style', render: (layout) => layout.style || 'None' },
  { key: 'sunlight', title: 'Sunlight', render: (layout) => layout.sunlight || 'None' },
  { key: 'size_label', title: 'Size', render: (layout) => layout.size_label || 'None' },
  { key: 'budget_label', title: 'Budget', render: (layout) => layout.budget_label || 'None' },
];

export default function LayoutsPage() {
  const layouts = useRequest(getDesignTemplates);
  const [dialog, setDialog] = useState(null); // { kind: 'form' | 'delete', layout }
  const close = () => setDialog(null);

  const removeLayout = async () => {
    const result = await deleteLayout(dialog.layout.id);
    if (!result.success) return result;
    toast.success(`${dialog.layout.title} deleted`);
    close();
    layouts.reload();
    return result;
  };

  return (
    <AdminPage
      title="Garden layouts" intro="The designs customers choose from on the Garden design page."
      actions={<button type="button" className="bb-btn" onClick={() => setDialog({ kind: 'form' })}>Add layout</button>}
    >
      <RequestState request={layouts} loading="Loading layouts" failed="Layouts could not load">
        {({ templates }) => (
          <AdminTable
            caption="Garden layouts" columns={COLUMNS} rows={templates} busy={layouts.loading} empty="There are no layouts yet. Add the first one."
            actions={(layout) => (
              <>
                <button type="button" className="admin-act" aria-label={`Edit ${layout.title}`} onClick={() => setDialog({ kind: 'form', layout })}>Edit</button>
                <button type="button" className="admin-act admin-act--danger" aria-label={`Delete ${layout.title}`} onClick={() => setDialog({ kind: 'delete', layout })}>Delete</button>
              </>
            )}
          />
        )}
      </RequestState>
      {dialog?.kind === 'form' && <LayoutForm layout={dialog.layout} onClose={close} onSaved={layouts.reload} />}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.layout.title}?`} text="It disappears from the Garden design page. Requests that customers already made with it stay."
          confirmLabel="Delete layout" busyLabel="Deleting layout" onConfirm={removeLayout} onClose={close}
        />
      )}
    </AdminPage>
  );
}
