import { Flower2, NotebookText, Package, Recycle, Shovel, Sprout } from 'lucide-react';
import Photo from './Photo';

// Products without a photo of their own get a plain icon, never a picture of something else.
const ICONS = [
  [/journal|book/i, NotebookText],
  [/spade|shovel|tool/i, Shovel],
  [/compost|fertili/i, Recycle],
  [/seed|plant|cact|succulent/i, Sprout],
  [/gnome|decor/i, Flower2],
];

export default function ProductPhoto({ product, alt = '', ...rest }) {
  const name = product.name || product.product_name || '';
  if (product.image_url) return <Photo src={product.image_url} alt={alt} {...rest} />;
  const Icon = ICONS.find(([words]) => words.test(`${name} `) || words.test(product.category_name || ''))?.[1] || Package;
  return (
    <span className="photo photo--icon" role={alt ? 'img' : undefined} aria-label={alt ? `${alt}, no photo yet` : undefined}>
      <Icon strokeWidth={1.25} aria-hidden="true" />
    </span>
  );
}
