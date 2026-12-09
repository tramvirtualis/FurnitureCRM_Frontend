import { CircleCheck, CircleOff, Lock, LockOpen, Pencil } from 'lucide-react'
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
import type { Warehouse } from '../types'

type Props = {
  warehouses: Warehouse[]
  // Chỉ ADMIN có nút sửa, ngừng dùng
  canManage: boolean
  onEdit: (warehouse: Warehouse) => void
  onToggleActive: (warehouse: Warehouse) => void
}

const ACTIVE: StatusStyle = { label: 'Đang dùng', tone: 'success', icon: CircleCheck }
const INACTIVE: StatusStyle = { label: 'Ngừng dùng', tone: 'muted', icon: CircleOff }

export default function WarehouseTable({ warehouses, canManage, onEdit, onToggleActive }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mã</TableHead>
          <TableHead>Tên kho</TableHead>
          <TableHead>Chi nhánh</TableHead>
          <TableHead>Địa chỉ</TableHead>
          <TableHead>Trạng thái</TableHead>
          {canManage && <TableHead className="w-24" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {warehouses.map((warehouse) => (
          <TableRow
            key={warehouse.id}
            className={warehouse.active ? undefined : 'text-muted-foreground'}
          >
            <TableCell className="font-mono text-xs">{warehouse.code}</TableCell>
            <TableCell className="font-medium">{warehouse.name}</TableCell>
            <TableCell>
              {warehouse.storeName ?? <span className="text-muted-foreground">Kho tổng</span>}
            </TableCell>
            <TableCell>
              {warehouse.address ?? <span className="text-muted-foreground">Chưa có</span>}
            </TableCell>
            <TableCell>
              <StatusBadge style={warehouse.active ? ACTIVE : INACTIVE} />
            </TableCell>
            {canManage && (
              <TableCell className="text-right whitespace-nowrap">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Sửa kho ${warehouse.name}`}
                  onClick={() => onEdit(warehouse)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${warehouse.active ? 'Ngừng dùng' : 'Dùng lại'} kho ${warehouse.name}`}
                  onClick={() => onToggleActive(warehouse)}
                >
                  {warehouse.active ? <Lock /> : <LockOpen />}
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
