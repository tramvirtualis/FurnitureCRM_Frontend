import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatVND } from '@/lib/format'
import type { Order } from '../types'

// Dòng hàng và tiền của đơn; mọi con số do backend tính, ở đây chỉ hiển thị
export default function OrderLineTable({ order }: { order: Order }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Sản phẩm</TableHead>
          <TableHead>Kho xuất</TableHead>
          <TableHead className="text-right">Đơn giá</TableHead>
          <TableHead className="text-right">SL</TableHead>
          <TableHead className="text-right">Giảm</TableHead>
          <TableHead className="text-right">Thành tiền</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {order.lines.map((line) => (
          <TableRow key={line.id}>
            <TableCell>
              <div className="font-medium">{line.productName}</div>
              <div className="text-muted-foreground text-xs">
                <span className="font-mono">{line.sku}</span> · {line.variantName}
              </div>
            </TableCell>
            <TableCell>{line.warehouseName}</TableCell>
            <TableCell className="text-right tabular-nums">{formatVND(line.unitPrice)}</TableCell>
            <TableCell className="text-right tabular-nums">{line.quantity}</TableCell>
            <TableCell className="text-muted-foreground text-right tabular-nums">
              {line.discount ? `-${formatVND(line.discount)}` : ''}
            </TableCell>
            <TableCell className="text-right tabular-nums">{formatVND(line.lineTotal)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={5} className="text-right">
            Tiền hàng
          </TableCell>
          <TableCell className="text-right tabular-nums">{formatVND(order.subtotal)}</TableCell>
        </TableRow>
        {order.discount > 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-right">
              Giảm giá đơn
            </TableCell>
            <TableCell className="text-right tabular-nums">-{formatVND(order.discount)}</TableCell>
          </TableRow>
        )}
        <TableRow>
          <TableCell colSpan={5} className="text-right font-semibold">
            Tổng cộng
          </TableCell>
          <TableCell className="text-right font-semibold tabular-nums">
            {formatVND(order.total)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
