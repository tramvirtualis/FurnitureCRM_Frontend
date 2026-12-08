import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpFromLine,
  ClipboardCheck,
  Truck,
  Undo2,
} from 'lucide-react'
import StatusBadge, { type StatusStyle } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { isReversible, MOVEMENT_TYPE_LABELS } from '../labels'
import type { StockMovement, StockMovementType } from '../types'

// Loại phiếu không phải trạng thái tốt/xấu nên dùng sắc trung tính, phân biệt bằng icon
const TYPE_ICONS = {
  RECEIPT: ArrowDownToLine,
  ISSUE: ArrowUpFromLine,
  ADJUSTMENT: ClipboardCheck,
  TRANSFER_OUT: ArrowRight,
  TRANSFER_IN: ArrowLeft,
  REVERSAL: Undo2,
  SALE: Truck,
} satisfies Record<StockMovementType, StatusStyle['icon']>

const typeStyle = (type: StockMovementType): StatusStyle => ({
  label: MOVEMENT_TYPE_LABELS[type],
  tone: type === 'REVERSAL' ? 'muted' : 'neutral',
  icon: TYPE_ICONS[type],
})

type Props = {
  movements: StockMovement[]
  onReverse: (movement: StockMovement) => void
}

// Thẻ kho: mới nhất trước, số thay đổi có dấu để thấy ngay tăng hay giảm
export default function MovementTable({ movements, onReverse }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Thời gian</TableHead>
          <TableHead>Loại</TableHead>
          <TableHead>Sản phẩm</TableHead>
          <TableHead>Kho</TableHead>
          <TableHead className="text-right">Thay đổi</TableHead>
          <TableHead className="text-right">Tồn sau</TableHead>
          <TableHead>Ghi chú</TableHead>
          <TableHead className="w-12" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {movements.map((m) => (
          <TableRow key={m.id}>
            <TableCell className="text-muted-foreground tabular-nums">
              {formatDateTime(m.createdAt)}
              <div className="text-xs">{m.createdByName}</div>
            </TableCell>
            <TableCell>
              <StatusBadge style={typeStyle(m.type)} />
              {m.reversalOfId && (
                <div className="text-muted-foreground mt-1 text-xs">
                  Đảo phiếu #{m.reversalOfId}
                </div>
              )}
            </TableCell>
            <TableCell>
              {m.productName ?? <span className="text-muted-foreground">Biến thể đã xóa</span>}
              <div className="text-muted-foreground text-xs">
                <span className="font-mono">{m.sku}</span>
                {m.variantName && ` · ${m.variantName}`}
              </div>
            </TableCell>
            <TableCell>{m.warehouseName}</TableCell>
            <TableCell
              className={cn(
                'text-right font-medium tabular-nums',
                m.quantity > 0 ? 'text-success' : 'text-destructive',
              )}
            >
              {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
            </TableCell>
            <TableCell className="text-right tabular-nums">{m.onHandAfter}</TableCell>
            <TableCell className="max-w-56 text-sm">{m.note}</TableCell>
            <TableCell className="text-right">
              {isReversible(m.type) && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Đảo phiếu #${m.id}`}
                  title="Đảo phiếu"
                  onClick={() => onReverse(m)}
                >
                  <Undo2 />
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
