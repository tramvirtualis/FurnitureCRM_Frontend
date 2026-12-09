import { Link } from 'react-router'
import InitialsAvatar from '@/components/common/InitialsAvatar'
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
          <TableHead>Đơn hàng</TableHead>
          <TableHead>Khách hàng</TableHead>
          <TableHead>Phụ trách</TableHead>
          <TableHead>Chi nhánh</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead className="text-right">Tổng tiền</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>
              <Link
                to={`/orders/${order.id}`}
                className="text-primary font-mono text-sm font-semibold hover:underline"
              >
                {order.code}
              </Link>
              <div className="text-muted-foreground text-xs">
                {formatDateTime(order.createdAt, 'DD/MM/YYYY HH:mm')}
              </div>
            </TableCell>
            <TableCell>
              {order.customerName ? (
                <div className="flex items-center gap-2.5">
                  <InitialsAvatar name={order.customerName} />
                  <span className="font-medium">{order.customerName}</span>
                </div>
              ) : (
                <span className="text-muted-foreground">Khách đã xóa</span>
              )}
            </TableCell>
            <TableCell className="text-muted-foreground">{order.ownerName}</TableCell>
            <TableCell className="text-muted-foreground">{order.storeName}</TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} />
            </TableCell>
            <TableCell className="text-right font-semibold">{formatVND(order.total)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
