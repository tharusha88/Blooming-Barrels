import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { deleteProduct, getAllProducts, getProductCategories, saveProduct } from '../../../api/adminAPI';
import ProductPhoto from '../../../components/ProductPhoto';
import { reloadCatalogue } from '../../../hooks/useCatalogue';
import useRequest from '../../../hooks/useRequest';
import { formatPrice } from '../../../utils/format';
import { countOf, formatCount } from '../../../utils/labels';
import AdminPage from '../components/AdminPage';
import AdminTable from '../components/AdminTable';
import ConfirmDialog from '../components/ConfirmDialog';
import RequestState from '../components/RequestState';
import SearchBar from '../components/SearchBar';
import StatusTag from '../components/StatusTag';
import ViewTabs from '../components/ViewTabs';
import ProductForm from './ProductForm';
import '../components/ProductCell.css';

const stockOf = (product) => Number(product.stock_quantity || 0);
const onSale = (product) => Number(product.is_active) === 1;
const VIEWS = [
  { key: 'all', label: 'All', keep: () => true },
  { key: 'sale', label: 'On sale', keep: onSale },
  { key: 'low', label: 'Low stock', keep: (product) => onSale(product) && stockOf(product) > 0 && stockOf(product) <= 5 },
  { key: 'out', label: 'Out of stock', keep: (product) => onSale(product) && stockOf(product) <= 0 },
  { key: 'off', label: 'Off sale', keep: (product) => !onSale(product) },
];

const COLUMNS = [
  {
    key: 'name', title: 'Product',
    render: (product) => (
      <span className="product-cell">
        <span className="product-cell-frame"><ProductPhoto product={product} /></span>
        <span>{product.name}<span className="admin-cell-note">{product.category_name || 'No category'}</span></span>
      </span>
    ),
  },
  { key: 'sku', title: 'SKU', render: (product) => product.sku || 'None' },
  { key: 'price', title: 'Price', numeric: true, render: (product) => formatPrice(product.price) },
  { key: 'stock_quantity', title: 'In stock', numeric: true, render: (product) => formatCount(stockOf(product)) },
  { key: 'status', title: 'Status', render: (product) => <StatusTag status={onSale(product) ? 'active' : 'off'} label={onSale(product) ? 'On sale' : 'Off sale'} /> },
];

const matches = (product, words) =>
  [product.name, product.sku, product.category_name, product.description].some((text) => String(text || '').toLowerCase().includes(words));

export default function ProductsPage() {
  const products = useRequest(getAllProducts);
  const categories = useRequest(getProductCategories);
  const [params, setParams] = useSearchParams();
  const [words, setWords] = useState('');
  const [dialog, setDialog] = useState(null); // { kind: 'form' | 'delete', product }
  const [movingId, setMovingId] = useState(null);
  const onSearch = useCallback((text) => setWords(text.toLowerCase()), []);
  const view = VIEWS.find(({ key }) => key === params.get('show')) || VIEWS[0];
  const close = () => setDialog(null);
  const refresh = () => { products.reload(); categories.reload(); reloadCatalogue(); };

  const toggleSale = async (product) => {
    setMovingId(product.id);
    const result = await saveProduct(product.id, { is_active: !onSale(product) });
    setMovingId(null);
    if (!result.success) { toast.error(`${product.name} was not changed. ${result.error}`); return; }
    toast.success(`${product.name} is ${onSale(product) ? 'off sale' : 'on sale'}`);
    refresh();
  };

  const removeProduct = async () => {
    const result = await deleteProduct(dialog.product.id);
    if (!result.success) return result;
    toast.success(`${dialog.product.name} deleted`);
    close();
    refresh();
    return result;
  };

  return (
    <AdminPage title="Products" actions={<button type="button" className="bb-btn" onClick={() => setDialog({ kind: 'form' })}>Add product</button>}>
      <RequestState request={products} loading="Loading products" failed="Products could not load">
        {({ rows: all }) => {
          const found = all.filter((product) => matches(product, words));
          const shown = found.filter(view.keep);
          return (
            <>
              <div className="admin-toolbar"><SearchBar label="Search by name, category or SKU" onSearch={onSearch} /></div>
              <ViewTabs
                label="Which products to show" current={view.key} views={VIEWS.map((each) => ({ ...each, count: found.filter(each.keep).length }))}
                onChange={(key) => setParams(key === 'all' ? {} : { show: key }, { replace: true })}
              />
              <p className="visually-hidden" role="status">{countOf(shown.length, 'product')} shown</p>
              <AdminTable
                caption="Products" columns={COLUMNS} rows={shown} busy={products.loading}
                empty={all.length === 0 ? 'There are no products yet. Add the first one.' : 'No products match. Change the search or show all products.'}
                actions={(product) => (
                  <>
                    <button type="button" className="admin-act" aria-label={`Edit ${product.name}`} onClick={() => setDialog({ kind: 'form', product })}>Edit</button>
                    <button type="button" className="admin-act" aria-label={`${onSale(product) ? 'Take off sale' : 'Put on sale'}: ${product.name}`} disabled={movingId === product.id} onClick={() => toggleSale(product)}>
                      {onSale(product) ? 'Take off sale' : 'Put on sale'}
                    </button>
                    <button type="button" className="admin-act admin-act--danger" aria-label={`Delete ${product.name}`} onClick={() => setDialog({ kind: 'delete', product })}>Delete</button>
                  </>
                )}
              />
            </>
          );
        }}
      </RequestState>

      {dialog?.kind === 'form' && <ProductForm product={dialog.product} categories={categories.data?.rows || []} onClose={close} onSaved={refresh} />}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.product.name}?`} text="It is removed for good, also from customers’ carts and wishlists. To hide it for a while, take it off sale instead."
          confirmLabel="Delete product" busyLabel="Deleting product" onConfirm={removeProduct} onClose={close}
        />
      )}
    </AdminPage>
  );
}
