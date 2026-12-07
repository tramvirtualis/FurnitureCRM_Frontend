import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatVND } from '@/lib/format'
import type { ProductVariant } from '../types'

type Props = {
  variants: ProductVariant[]
  // Chỉ ADMIN, MANAGER có nút sửa / xóa
  canEdit: boolean
  onEdit: (variant: ProductVariant) => void
  onDelete: (variant: ProductVariant) => void
}

export default function VariantTable({ variants, canEdit, onEdit, onDelete }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>SKU</TableHead>
          <TableHead>Tên biến thể</TableHead>
          <TableHead className="text-right">Giá bán</TableHead>
          {canEdit && <TableHead className="w-24" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {variants.map((variant) => (
          <TableRow key={variant.id}>
            <TableCell className="font-mono text-xs">{variant.sku}</TableCell>
            <TableCell>{variant.name}</TableCell>
            <TableCell className="text-right tabular-nums">{formatVND(variant.price)}</TableCell>
            {canEdit && (
              <TableCell className="text-right whitespace-nowrap">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Sửa biến thể ${variant.sku}`}
                  onClick={() => onEdit(variant)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Xóa biến thể ${variant.sku}`}
                  onClick={() => onDelete(variant)}
                >
                  <Trash2 />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
