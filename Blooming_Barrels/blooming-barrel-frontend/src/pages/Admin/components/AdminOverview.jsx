import { Link } from 'react-router-dom';
import { getAdminStats, getRecentActivity } from '../../../utils/api';
import { formatPrice } from '../../../utils/format';
import { formatCount, formatMoment } from '../../../utils/labels';
import useRequest from '../../../hooks/useRequest';
import AdminCard from './AdminCard';
import AdminNotice from './AdminNotice';
import AdminPage from './AdminPage';
import RequestState from './RequestState';
import WaitingList from './WaitingList';
import './AdminOverview.css';

const TOTALS = [
  { key: 'totalRevenue', title: 'Sales', note: 'Cancelled and refunded orders are left out', format: formatPrice, to: '/admin/reports' },
  { key: 'totalOrders', growth: 'orderGrowth', title: 'Orders', to: '/admin/orders' },
  { key: 'totalProducts', growth: 'productGrowth', title: 'Products on sale', to: '/admin/products' },
  { key: 'totalUsers', growth: 'userGrowth', title: 'Users', to: '/admin/users' },
  { key: 'totalArticles', title: 'Published guides', to: '/admin/guides' },
  { key: 'totalWishlistItems', growth: 'wishlistGrowth', title: 'Wishlist items' },
];

const describeGrowth = (value) => {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return '';
  if (Number(value) === 0) return 'No change in 30 days';
  return `${Number(value) > 0 ? 'Up' : 'Down'} ${Math.abs(Number(value))}% in 30 days`;
};

// The totals matter most, so the page still opens when only the activity list fails.
const loadOverview = async () => {
  const [stats, activity] = await Promise.all([getAdminStats(), getRecentActivity()]);
  if (!stats.success) return stats;
  return {
    success: true,
    stats: stats.data || {},
    activity: activity.success && Array.isArray(activity.data) ? activity.data : [],
    activityError: activity.success ? null : activity.error,
  };
};

export default function AdminOverview() {
  const overview = useRequest(loadOverview);

  return (
    <AdminPage title="Overview">
      <RequestState request={overview} loading="Loading the overview" failed="The overview could not load">
        {({ stats, activity, activityError }) => (
          <>
            <WaitingList waiting={stats.waiting || {}} />
            <div className="admin-overview">
              <AdminCard title="The shop so far">
                <table className="admin-totals">
                  <caption className="visually-hidden">Site totals</caption>
                  <tbody>
                    {TOTALS.map(({ key, growth, title, to, note = describeGrowth(stats[growth]), format = formatCount }) => (
                      <tr key={key}>
                        <th scope="row">
                          {to ? <Link to={to}>{title}</Link> : title}
                          {note && <span className="admin-totals-note">{note}</span>}
                        </th>
                        <td className="admin-totals-count">{stats[key] === undefined ? 'Not sent' : format(stats[key])}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </AdminCard>

              <AdminCard title="Recent activity">
                {activityError && <AdminNotice tone="error">Recent activity could not load. {activityError}</AdminNotice>}
                {!activityError && activity.length === 0 && <p className="admin-table-empty">Nothing has happened yet. New sign-ups and orders will show here.</p>}
                <ol className="admin-activity">
                  {activity.slice(0, 8).map((event, index) => (
                    <li key={index}>
                      <time dateTime={event.timestamp}>{formatMoment(event.timestamp)}</time>
                      <span>{event.description}</span>
                    </li>
                  ))}
                </ol>
              </AdminCard>
            </div>
          </>
        )}
      </RequestState>
    </AdminPage>
  );
}
