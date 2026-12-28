import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { deleteGuide, getAllGuides, publishGuide } from '../../../api/adminAPI';
import useRequest from '../../../hooks/useRequest';
import { formatDate } from '../../../utils/format';
import { formatCount } from '../../../utils/labels';
import AdminPage from '../components/AdminPage';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import RequestState from '../components/RequestState';
import StatusTag from '../components/StatusTag';
import ViewTabs from '../components/ViewTabs';

const isLive = (guide) => guide.status === 'published';
const nameOf = (guide) => guide.title || 'Untitled';
const VIEWS = [
  { key: 'all', label: 'All', keep: () => true, empty: 'There are no guides yet. Write the first one.' },
  { key: 'published', label: 'Published', keep: isLive, empty: 'Nothing is published yet. Publish a draft to put it on the site.' },
  { key: 'drafts', label: 'Drafts', keep: (guide) => !isLive(guide), empty: 'No drafts. Everything written so far is published.' },
];

const COLUMNS = [
  { key: 'title', title: 'Guide', render: (guide) => <>{nameOf(guide)}{guide.author && <span className="admin-cell-note">By {guide.author}</span>}</> },
  { key: 'category_name', title: 'Category', render: (guide) => guide.category_name || 'None' },
  { key: 'status', title: 'Status', render: (guide) => <StatusTag status={guide.status} /> },
  { key: 'updated_at', title: 'Last changed', render: (guide) => formatDate(guide.updated_at) || 'Unknown' },
  { key: 'views_count', title: 'Views', numeric: true, render: (guide) => formatCount(guide.views_count) },
];

export default function GuidesPage() {
  const guides = useRequest(getAllGuides);
  const [viewKey, setViewKey] = useState('all');
  const [publishingId, setPublishingId] = useState(null);
  const [leaving, setLeaving] = useState(null); // The guide about to be deleted.
  const view = VIEWS.find(({ key }) => key === viewKey);

  const publish = async (guide) => {
    setPublishingId(guide.id);
    const result = await publishGuide(guide.id);
    setPublishingId(null);
    if (!result.success) { toast.error(`"${nameOf(guide)}" was not published. ${result.error}`); return; }
    toast.success(`"${nameOf(guide)}" published`);
    guides.reload();
  };

  const removeGuide = async () => {
    const result = await deleteGuide(leaving.id);
    if (!result.success) return result;
    toast.success(`"${nameOf(leaving)}" deleted`);
    setLeaving(null);
    guides.reload();
    return result;
  };

  return (
    <AdminPage title="Care guides" actions={<Link className="bb-btn" to="/admin/guides/new">Write a guide</Link>}>
      <RequestState request={guides} loading="Loading guides" failed="Guides could not load">
        {({ rows: all }) => (
          <>
            <ViewTabs label="Which guides to show" current={viewKey} onChange={setViewKey} views={VIEWS.map((each) => ({ ...each, count: all.filter(each.keep).length }))} />
            <AdminTable
              caption="Care guides" columns={COLUMNS} rows={all.filter(view.keep)} busy={guides.loading} empty={all.length === 0 ? VIEWS[0].empty : view.empty}
              actions={(guide) => (
                <>
                  {isLive(guide)
                    ? <Link className="admin-act" aria-label={`Comments on ${nameOf(guide)}`} to={`/admin/comments?guide=${guide.id}`}>Comments</Link>
                    : <button type="button" className="admin-act" aria-label={`Publish ${nameOf(guide)}`} disabled={publishingId === guide.id} onClick={() => publish(guide)}>{publishingId === guide.id ? 'Publishing' : 'Publish'}</button>}
                  <Link className="admin-act" aria-label={`Edit ${nameOf(guide)}`} to={`/admin/guides/${guide.id}`}>Edit</Link>
                  <button type="button" className="admin-act admin-act--danger" aria-label={`Delete ${nameOf(guide)}`} onClick={() => setLeaving(guide)}>Delete</button>
                </>
              )}
            />
          </>
        )}
      </RequestState>
      {leaving && (
        <ConfirmDialog
          title={`Delete "${nameOf(leaving)}"?`} text="The guide, its comments and its ratings are removed for good. To hide it for a while, edit it and take it offline instead."
          confirmLabel="Delete guide" busyLabel="Deleting guide" onConfirm={removeGuide} onClose={() => setLeaving(null)}
        />
      )}
    </AdminPage>
  );
}
