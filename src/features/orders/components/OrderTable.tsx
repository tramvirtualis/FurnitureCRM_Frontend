import { Link } from 'react-router'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDateTime, formatVND } from '@/lib/format'
import type { OrderSummary } from '../types'
import OrderStatusBadge from './OrderStatusBadge'

export default function OrderTable({ orders }: { orders: OrderSummary[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mã đơn</TableHead>
          <TableHead>Khách hàng</TableHead>
          <TableHead>Phụ trách</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead className="text-right">Tổng tiền</TableHead>
          <TableHead className="text-right">Ngày tạo</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-mono text-xs font-medium">
              <Link to={`/orders/${order.id}`} className="hover:underline">
                {order.code}
              </Link>
            </TableCell>
            <TableCell>
              {order.customerName ?? <span className="text-muted-foreground">Khách đã xóa</span>}
            </TableCell>
            <TableCell>{order.ownerName}</TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} />
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatVND(order.total)}
            </TableCell>
            <TableCell className="text-muted-foreground text-right tabular-nums">
              {formatDateTime(order.createdAt, 'DD/MM/YYYY')}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
