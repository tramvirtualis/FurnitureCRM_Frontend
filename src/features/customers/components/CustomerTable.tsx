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
import { formatDateTime } from '@/lib/format'
import { SOURCE_LABELS } from '../labels'
import type { Customer } from '../types'
import CustomerStatusBadge from './CustomerStatusBadge'

export default function CustomerTable({ customers }: { customers: Customer[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Họ tên</TableHead>
          <TableHead>Số điện thoại</TableHead>
          <TableHead>Nguồn</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead>Phụ trách</TableHead>
          <TableHead className="text-right">Ngày tạo</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow key={customer.id}>
            <TableCell>
              <div className="flex items-center gap-2.5">
                <InitialsAvatar name={customer.fullName} />
                <div className="min-w-0">
                  <Link to={`/customers/${customer.id}`} className="font-medium hover:underline">
                    {customer.fullName}
                  </Link>
                  {customer.email && (
                    <div className="text-muted-foreground truncate text-xs">{customer.email}</div>
                  )}
                </div>
              </div>
            </TableCell>
            <TableCell className="tabular-nums">{customer.phone}</TableCell>
            <TableCell className="text-muted-foreground">
              {SOURCE_LABELS[customer.source]}
            </TableCell>
            <TableCell>
              <CustomerStatusBadge status={customer.status} />
            </TableCell>
            <TableCell>
              {customer.ownerName ?? <span className="text-warning text-sm">Chưa chia</span>}
            </TableCell>
            <TableCell className="text-muted-foreground text-right tabular-nums">
              {formatDateTime(customer.createdAt, 'DD/MM/YYYY')}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
