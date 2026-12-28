import { useState } from 'react';
import { toast } from 'react-toastify';
import { saveProduct } from '../../../api/adminAPI';
import useFormSubmit from '../../../hooks/useFormSubmit';
import AdminDialog from '../components/AdminDialog';
import AdminField from '../components/AdminField';
import FormActions from '../components/FormActions';
import PictureField from '../components/PictureField';
import './ProductForm.css';

const NEW = 'new';

/** Adds a product, or edits `product` when one is given. */
export default function ProductForm({ product, categories, onClose, onSaved }) {
  const [category, setCategory] = useState(product?.category_id ?? '');
  const [uploading, setUploading] = useState(false);
  const facts = product?.specifications || {};

  const form = useFormSubmit(
    ({ light, water, handling, pot, category_id, ...values }, data) => saveProduct(product?.id, {
      ...values,
      category_id: category_id === NEW ? null : category_id,
      specifications: { light, water, handling, pot },
      is_active: data.has('is_active'),
    }),
    (_result, { name }) => {
      toast.success(product ? `Changes to ${name} saved` : `${name} added`);
      onSaved();
      onClose();
    },
  );

  return (
    <AdminDialog title={product ? `Edit ${product.name}` : 'Add product'} onClose={onClose} wide>
      <form className="admin-form" onSubmit={form.onSubmit}>
        <PictureField label="Photo" name="image_url" value={product?.image_url} onBusy={setUploading} />
        <div className="admin-fields">
          <AdminField label="Name" name="name" defaultValue={product?.name || ''} maxLength={255} autoComplete="off" full required />
          <AdminField label="Price in rupees" name="price" type="number" min="0.01" step="0.01" inputMode="decimal" defaultValue={product?.price ?? ''} required />
          <AdminField label="How many in stock" name="stock_quantity" type="number" min="0" step="1" inputMode="numeric" defaultValue={product?.stock_quantity ?? ''} required />
          <AdminField label="Category" name="category_id" as="select" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">No category</option>
            {categories.map((each) => <option key={each.id} value={each.id}>{each.name}</option>)}
            <option value={NEW}>Add a new category</option>
          </AdminField>
          {category === NEW && <AdminField label="Name of the new category" name="new_category" maxLength={100} autoComplete="off" autoFocus required />}
          <AdminField label="SKU (optional)" name="sku" defaultValue={product?.sku || ''} maxLength={100} autoComplete="off" />
          <AdminField label="Description" name="description" as="textarea" rows={4} defaultValue={product?.description || ''} maxLength={5000} full />
        </div>
        <fieldset className="product-facts">
          <legend>Care facts (optional)</legend>
          <p className="admin-hint">Shown on the product page. Leave one empty to hide it.</p>
          <div className="admin-fields">
            <AdminField label="Light" name="light" defaultValue={facts.light || ''} maxLength={200} autoComplete="off" />
            <AdminField label="Water" name="water" defaultValue={facts.water || ''} maxLength={200} autoComplete="off" />
            <AdminField label="Handling" name="handling" defaultValue={facts.handling || ''} maxLength={200} autoComplete="off" />
            <AdminField label="Shown in" name="pot" defaultValue={facts.pot || ''} maxLength={200} autoComplete="off" />
          </div>
        </fieldset>
        <label className="product-sale"><input type="checkbox" name="is_active" defaultChecked={!product || Number(product.is_active) === 1} /> Show this product in the shop</label>
        <FormActions error={form.error} saving={form.saving} disabled={uploading} label={product ? 'Save changes' : 'Add product'} onCancel={onClose} />
      </form>
    </AdminDialog>
  );
}
