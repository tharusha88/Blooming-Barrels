import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAllOrders } from '../../../api/adminAPI';
import useRequest from '../../../hooks/useRequest';
import { formatDate, formatPrice } from '../../../utils/format';
import { countOf } from '../../../utils/labels';
import AdminPage from '../components/AdminPage';
import AdminTable from '../components/AdminTable';
import Pagination from '../components/Pagination';
import RequestState from '../components/RequestState';
import SearchBar from '../components/SearchBar';
import StatusTag from '../components/StatusTag';
import ViewTabs from '../components/ViewTabs';
import OrderDialog from './OrderDialog';
import { STATUSES } from './orderStatus';

const piecesIn = (order) => order.items.reduce((sum, item) => sum + item.quantity, 0);

const COLUMNS = [
  { key: 'id', title: 'Order', render: (order) => <>Order {order.id}<span className="admin-cell-note">{formatDate(order.created_at)}</span></> },
  { key: 'customer', title: 'Customer', render: (order) => <>{order.delivery_name || order.customer}<span className="admin-cell-note">{order.delivery_email || order.customer_email}</span></> },
  { key: 'items', title: 'Items', numeric: true, render: piecesIn },
  { key: 'total', title: 'Total', numeric: true, render: (order) => formatPrice(order.total) },
  { key: 'status', title: 'Status', render: (order) => <StatusTag status={order.status} /> },
];

export default function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const status = STATUSES.some(({ key }) => key === params.get('status')) ? params.get('status') : '';
  const [query, setQuery] = useState({ page: 1, search: '' });
  const [openId, setOpenId] = useState(null);
  const { page, search } = query;

  const load = useCallback(() => getAllOrders({ page, status, search }), [page, status, search]);
  const orders = useRequest(load);
  const onSearch = useCallback((words) => setQuery((before) => (before.search === words ? before : { page: 1, search: words })), []);
  const onView = (key) => { setQuery({ page: 1, search }); setParams(key ? { status: key } : {}, { replace: true }); };

  return (
    <AdminPage title="Orders">
      <div className="admin-toolbar"><SearchBar label="Search by order number, name or email" onSearch={onSearch} delay={300} /></div>
      <RequestState request={orders} loading="Loading orders" failed="Orders could not load">
        {({ data }) => {
          const open = data.orders.find((order) => order.id === openId);
          const all = Object.values(data.counts).reduce((sum, count) => sum + count, 0);
          return (
            <>
              <ViewTabs
                label="Which orders to show" current={status} onChange={onView}
                views={[{ key: '', label: 'All', count: all }, ...STATUSES.map((each) => ({ ...each, count: data.counts[each.key] || 0 }))]}
              />
              <AdminTable
                caption="Orders" columns={COLUMNS} rows={data.orders} busy={orders.loading}
                empty={all === 0 ? 'No one has ordered yet. Orders show here as soon as a customer checks out.' : 'No orders match. Change the search or show all orders.'}
                actions={(order) => <button type="button" className="admin-act" aria-label={`Open order ${order.id}`} onClick={() => setOpenId(order.id)}>Open</button>}
              />
              <Pagination
                page={page} totalPages={data.pagination.totalPages} busy={orders.loading}
                summary={countOf(data.pagination.total, 'order')} onChange={(next) => setQuery({ page: next, search })}
              />
              {open && <OrderDialog order={open} onClose={() => setOpenId(null)} onSaved={orders.reload} />}
            </>
          );
        }}
      </RequestState>
    </AdminPage>
  );
}
