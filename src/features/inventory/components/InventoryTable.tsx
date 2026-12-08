import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  CircleAlert,
  CircleX,
  ClipboardCheck,
  History,
} from 'lucide-react'
import { Link } from 'react-router'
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
import { LOW_STOCK_THRESHOLD } from '../labels'
import type { StockAction } from '../schemas'
import type { InventoryItem } from '../types'

type Props = {
  items: InventoryItem[]
  // Chỉ ADMIN, MANAGER có nút ghi phiếu và xem thẻ kho
  canManage: boolean
  onAction: (action: StockAction, item: InventoryItem) => void
}

const ACTIONS = [
  { action: 'receipt', label: 'Nhập kho', icon: ArrowDownToLine },
  { action: 'issue', label: 'Xuất kho', icon: ArrowUpFromLine },
  { action: 'adjustment', label: 'Kiểm kê', icon: ClipboardCheck },
  { action: 'transfer', label: 'Chuyển kho', icon: ArrowLeftRight },
] as const

const OUT_OF_STOCK: StatusStyle = { label: 'Hết hàng', tone: 'danger', icon: CircleX }
const LOW_STOCK: StatusStyle = { label: 'Sắp hết', tone: 'warning', icon: CircleAlert }

// Chỉ nhắc khi cần nhập thêm; còn nhiều hàng thì không gắn nhãn cho đỡ rối
const stockStyle = (available: number) =>
  available <= 0 ? OUT_OF_STOCK : available <= LOW_STOCK_THRESHOLD ? LOW_STOCK : null

export default function InventoryTable({ items, canManage, onAction }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Sản phẩm</TableHead>
          <TableHead>Kho</TableHead>
          <TableHead className="w-56">Có thể bán / đang giữ</TableHead>
          <TableHead className="text-right">Đang có</TableHead>
          {canManage && <TableHead className="w-44" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const label = item.sku ?? `#${item.variantId}`
          const stock = stockStyle(item.available)
          return (
            <TableRow key={`${item.warehouseId}-${item.variantId}`}>
              <TableCell>
                {item.productId ? (
                  <Link to={`/products/${item.productId}`} className="font-medium hover:underline">
                    {item.productName}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Biến thể đã xóa</span>
                )}
                <div className="text-muted-foreground text-xs">
                  <span className="font-mono">{item.sku}</span>
                  {item.variantName && ` · ${item.variantName}`}
                </div>
                {stock && (
                  <div className="mt-1">
                    <StatusBadge style={stock} />
                  </div>
                )}
              </TableCell>
              <TableCell>{item.warehouseName}</TableCell>
              <TableCell>
                <StockBar available={item.available} reserved={item.reserved} />
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">{item.onHand}</TableCell>
              {canManage && (
                <TableCell className="text-right whitespace-nowrap">
                  {ACTIONS.map(({ action, label: actionLabel, icon: Icon }) => (
                    <Button
                      key={action}
                      variant="ghost"
                      size="icon"
                      aria-label={`${actionLabel} ${label} tại ${item.warehouseName}`}
                      title={actionLabel}
                      onClick={() => onAction(action, item)}
                    >
                      <Icon />
                    </Button>
                  ))}
                  <Button variant="ghost" size="icon" asChild title="Thẻ kho">
                    <Link
                      to={`/inventory/movements?warehouseId=${item.warehouseId}&variantId=${item.variantId}`}
                      aria-label={`Thẻ kho ${label} tại ${item.warehouseName}`}
                    >
                      <History />
                    </Link>
                  </Button>
                </TableCell>
              )}
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

// Một thanh cho số đang có: phần đậm là có thể bán, phần nhạt là đang giữ cho đơn đã xác nhận
function StockBar({ available, reserved }: { available: number; reserved: number }) {
  const total = Math.max(available, 0) + reserved
  const percent = total ? (Math.max(available, 0) / total) * 100 : 0
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline gap-2 text-sm tabular-nums">
        <span className="font-semibold">{available}</span>
        <span className="text-muted-foreground text-xs">
          có thể bán{reserved > 0 && ` · ${reserved} đang giữ`}
        </span>
      </div>
      <div aria-hidden className="bg-primary/15 h-1.5 overflow-hidden rounded-full">
        <div className="bg-primary h-full rounded-full" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
