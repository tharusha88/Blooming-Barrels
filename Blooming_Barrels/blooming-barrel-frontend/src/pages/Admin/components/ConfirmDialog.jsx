import { useState } from 'react';
import AdminDialog from './AdminDialog';
import AdminNotice from './AdminNotice';
import './AdminField.css';

/** Asks before something is removed. `onConfirm` resolves to { success, error }; a failure is shown here. */
export default function ConfirmDialog({ title, text, confirmLabel, busyLabel, blocked = false, cancelLabel = 'Cancel', onConfirm, onClose }) {
  const [state, setState] = useState({ busy: false, error: null });

  const confirm = async () => {
    setState({ busy: true, error: null });
    const result = await onConfirm();
    if (!result.success) setState({ busy: false, error: result.error });
  };

  return (
    <AdminDialog title={title} onClose={onClose}>
      <p className="admin-dialog-text">{text}</p>
      {state.error && <AdminNotice tone="error">{state.error}</AdminNotice>}
      <div className="admin-form-actions">
        <button type="button" className="bb-btn bb-btn--quiet" onClick={onClose}>{cancelLabel}</button>
        <button type="button" className="bb-btn admin-delete" disabled={state.busy || blocked} onClick={confirm}>
          {state.busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </AdminDialog>
  );
}
