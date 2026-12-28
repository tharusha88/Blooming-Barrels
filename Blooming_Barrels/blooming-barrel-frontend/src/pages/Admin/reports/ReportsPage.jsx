import { Link } from 'react-router-dom';
import { getAllGuides, getSales } from '../../../api/adminAPI';
import ProductPhoto from '../../../components/ProductPhoto';
import useRequest from '../../../hooks/useRequest';
import { describeRating, summariseArticles } from '../../../utils/articleStats';
import { formatDate, formatPrice } from '../../../utils/format';
import { formatCount } from '../../../utils/labels';
import AdminCard from '../components/AdminCard';
import AdminPage from '../components/AdminPage';
import AdminTable from '../components/AdminTable';
import RequestState from '../components/RequestState';
import StatCard from '../components/StatCard';
import SalesChart from './SalesChart';
import '../components/ProductCell.css';

const SELLERS = [
  { key: 'name', title: 'Product', render: (product) => <span className="product-cell"><span className="product-cell-frame"><ProductPhoto product={product} /></span>{product.name}</span> },
  { key: 'sold', title: 'Sold', numeric: true, render: (product) => formatCount(product.sold) },
  { key: 'total', title: 'Sales', numeric: true, render: (product) => formatPrice(product.total) },
];
const GUIDES = [
  { key: 'title', title: 'Guide', render: (guide) => <Link to={`/blog/${guide.id}`}>{guide.title || 'Untitled'}</Link> },
  { key: 'published_at', title: 'Published', render: (guide) => formatDate(guide.published_at) || 'Unknown' },
  { key: 'rating_average', title: 'Rating', numeric: true, render: describeRating },
  { key: 'views_count', title: 'Views', numeric: true, render: (guide) => formatCount(guide.views_count) },
];
const LONGEST = 10;

export default function ReportsPage() {
  const sales = useRequest(getSales);
  const guides = useRequest(getAllGuides);

  return (
    <AdminPage title="Reports" intro="Cancelled and refunded orders are left out of every sales figure.">
      <RequestState request={sales} loading="Loading sales" failed="Sales could not load">
        {({ data }) => (
          <>
            <AdminCard title="Sales in the last 12 months"><SalesChart months={data.months} /></AdminCard>
            <AdminCard title="Best sellers of all time"><AdminTable caption="Best sellers of all time" columns={SELLERS} rows={data.products} empty="Nothing has been sold yet." /></AdminCard>
          </>
        )}
      </RequestState>
      <RequestState request={guides} loading="Loading guide figures" failed="Guide figures could not load">
        {({ rows }) => {
          const published = rows.filter((guide) => guide.status === 'published');
          const summary = summariseArticles(published);
          const ranked = [...published].sort((a, b) => b.views_count - a.views_count).slice(0, LONGEST);
          return (
            <AdminCard title="Most read care guides">
              <dl className="admin-figures">
                <StatCard label="published guides" value={formatCount(summary.published)} />
                <StatCard label="views in total" value={formatCount(summary.views)} />
                {summary.rating && <StatCard label="average rating" value={summary.rating} />}
              </dl>
              <AdminTable caption="Most read care guides" columns={GUIDES} rows={ranked} empty="No guides are published yet, so there is nothing to count." />
            </AdminCard>
          );
        }}
      </RequestState>
    </AdminPage>
  );
}
