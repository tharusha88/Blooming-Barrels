import { useState } from 'react';
import { toast } from 'react-toastify';
import { downloadBackup } from '../../../api/adminAPI';
import useRequest from '../../../hooks/useRequest';
import { API_BASE_URL, getAdminStats } from '../../../utils/api';
import AdminCard from './AdminCard';
import AdminNotice from './AdminNotice';
import AdminPage from './AdminPage';
import './SystemSettings.css';

const describe = ({ loading, error }) => {
  if (loading) return 'Checking';
  return error ? `Not working. ${error}` : 'Answering';
};

const saveFile = (file) => {
  const link = document.createElement('a');
  const address = URL.createObjectURL(file);
  link.href = address;
  link.download = `blooming_barrels-${new Date().toLocaleDateString('sv')}.sql`; // Swedish dates read 2026-12-28.
  link.click();
  setTimeout(() => URL.revokeObjectURL(address), 1000);
};

export default function SystemSettings() {
  const server = useRequest(getAdminStats);
  const [backup, setBackup] = useState({ busy: false, error: null });

  const onBackup = async () => {
    setBackup({ busy: true, error: null });
    const result = await downloadBackup();
    setBackup({ busy: false, error: result.success ? null : result.error });
    if (!result.success) return;
    saveFile(result.file);
    toast.success('Backup downloaded');
  };

  return (
    <AdminPage title="Settings">
      <AdminCard title="Backup">
        <p className="admin-backup">Saves every user, order, product, layout, guide and comment in one file. Uploaded photos are not in it. The file holds customers’ personal details, so keep it somewhere private.</p>
        {backup.error && <AdminNotice tone="error">The backup was not made. {backup.error}</AdminNotice>}
        <button type="button" className="bb-btn" disabled={backup.busy} onClick={onBackup}>{backup.busy ? 'Making the backup' : 'Download backup'}</button>
        <p className="admin-backup admin-hint">To go back to a backup, import the file into the blooming_barrels database with phpMyAdmin or MySQL Workbench. It replaces everything that is there.</p>
      </AdminCard>

      <AdminCard title="Server" actions={<button type="button" className="admin-check" disabled={server.loading} onClick={server.reload}>Check again</button>}>
        <dl className="admin-facts">
          <dt>Address</dt>
          <dd>{API_BASE_URL || 'Same address as this site'}</dd>
          <dt>Status</dt>
          <dd role="status">{describe(server)}</dd>
        </dl>
      </AdminCard>
    </AdminPage>
  );
}
