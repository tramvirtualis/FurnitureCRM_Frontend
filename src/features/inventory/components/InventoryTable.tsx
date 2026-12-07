import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  ClipboardCheck,
  History,
} from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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

export default function InventoryTable({ items, canManage, onAction }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Sản phẩm</TableHead>
          <TableHead>Kho</TableHead>
          <TableHead className="text-right">Đang có</TableHead>
          <TableHead className="text-right">Đang giữ</TableHead>
          <TableHead className="text-right">Có thể bán</TableHead>
          {canManage && <TableHead className="w-44" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => {
          const label = item.sku ?? `#${item.variantId}`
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
              </TableCell>
              <TableCell>{item.warehouseName}</TableCell>
              <TableCell className="text-right tabular-nums">{item.onHand}</TableCell>
              <TableCell className="text-muted-foreground text-right tabular-nums">
                {item.reserved}
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {item.available}
              </TableCell>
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
