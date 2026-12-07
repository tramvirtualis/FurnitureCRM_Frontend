import { Lock, LockOpen, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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

export default function WarehouseTable({ warehouses, canManage, onEdit, onToggleActive }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mã</TableHead>
          <TableHead>Tên kho</TableHead>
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
              {warehouse.address ?? <span className="text-muted-foreground">Chưa có</span>}
            </TableCell>
            <TableCell>
              <Badge variant={warehouse.active ? 'secondary' : 'outline'}>
                {warehouse.active ? 'Đang dùng' : 'Ngừng dùng'}
              </Badge>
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
