import { Link } from 'react-router'
import { CATEGORY_LABELS, formatPriceRange } from '../labels'
import type { ProductSummary } from '../types'
import ProductImage from './ProductImage'

// Dạng lưới có ảnh lớn, để nhân viên cho khách xem tại showroom
export default function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => (
        <li key={product.id}>
          <Link
            to={`/products/${product.id}`}
            className="group focus-visible:ring-ring flex flex-col gap-2 rounded-md outline-none focus-visible:ring-2"
          >
            <ProductImage
              url={product.imageUrl}
              alt=""
              className="aspect-square w-full rounded-md transition-opacity group-hover:opacity-90"
            />
            <div className="flex flex-col gap-0.5">
              <span className="font-medium group-hover:underline">{product.name}</span>
              <span className="text-muted-foreground text-xs">
                {CATEGORY_LABELS[product.category]} · {product.variantCount} biến thể
              </span>
              <span className="text-sm tabular-nums">
                {formatPriceRange(product.minPrice, product.maxPrice) || (
                  <span className="text-muted-foreground">Chưa có giá</span>
                )}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
