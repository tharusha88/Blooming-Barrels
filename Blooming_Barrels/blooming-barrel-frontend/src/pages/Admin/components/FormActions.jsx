import AdminNotice from './AdminNotice';

/** The end of a dialog form: what went wrong, then save or cancel. */
export default function FormActions({ error, saving, label, savingLabel = 'Saving', disabled = false, cancelLabel = 'Cancel', onCancel }) {
  return (
    <>
      {error && <AdminNotice tone="error">{error}</AdminNotice>}
      <div className="admin-form-actions">
        <button type="submit" className="bb-btn" disabled={saving || disabled}>{saving ? savingLabel : label}</button>
        <button type="button" className="bb-btn bb-btn--quiet" onClick={onCancel}>{cancelLabel}</button>
      </div>
    </>
  );
}
