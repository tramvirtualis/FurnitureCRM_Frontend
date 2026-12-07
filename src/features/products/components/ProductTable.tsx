import { Link } from 'react-router'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CATEGORY_LABELS, formatPriceRange } from '../labels'
import type { ProductSummary } from '../types'

export default function ProductTable({ products }: { products: ProductSummary[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tên sản phẩm</TableHead>
          <TableHead>Loại</TableHead>
          <TableHead className="text-right">Biến thể</TableHead>
          <TableHead className="text-right">Giá bán</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell className="font-medium">
              <Link to={`/products/${product.id}`} className="hover:underline">
                {product.name}
              </Link>
            </TableCell>
            <TableCell>{CATEGORY_LABELS[product.category]}</TableCell>
            <TableCell className="text-right tabular-nums">{product.variantCount}</TableCell>
            <TableCell className="text-right tabular-nums">
              {formatPriceRange(product.minPrice, product.maxPrice) || (
                <span className="text-muted-foreground">Chưa có giá</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
