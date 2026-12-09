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
import type { Store } from '../types'

type Props = {
  stores: Store[]
  // Chỉ ADMIN có nút sửa, ngừng hoạt động
  canManage: boolean
  onEdit: (store: Store) => void
  onToggleActive: (store: Store) => void
}

const ACTIVE: StatusStyle = { label: 'Đang hoạt động', tone: 'success', icon: CircleCheck }
const INACTIVE: StatusStyle = { label: 'Ngừng hoạt động', tone: 'muted', icon: CircleOff }

const missing = <span className="text-muted-foreground">Chưa có</span>

export default function StoreTable({ stores, canManage, onEdit, onToggleActive }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mã</TableHead>
          <TableHead>Chi nhánh</TableHead>
          <TableHead>Liên hệ</TableHead>
          <TableHead>Giờ mở cửa</TableHead>
          <TableHead>Trạng thái</TableHead>
          {canManage && <TableHead className="w-24" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {stores.map((store) => (
          <TableRow key={store.id} className={store.active ? undefined : 'text-muted-foreground'}>
            <TableCell className="font-mono text-xs">{store.code}</TableCell>
            <TableCell>
              <p className="font-medium">{store.name}</p>
              <p className="text-muted-foreground text-xs">{store.address ?? 'Chưa có địa chỉ'}</p>
            </TableCell>
            <TableCell className="tabular-nums">{store.phone ?? missing}</TableCell>
            <TableCell>{store.openingHours ?? missing}</TableCell>
            <TableCell>
              <StatusBadge style={store.active ? ACTIVE : INACTIVE} />
            </TableCell>
            {canManage && (
              <TableCell className="text-right whitespace-nowrap">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Sửa chi nhánh ${store.name}`}
                  onClick={() => onEdit(store)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${store.active ? 'Ngừng hoạt động' : 'Mở lại'} chi nhánh ${store.name}`}
                  onClick={() => onToggleActive(store)}
                >
                  {store.active ? <Lock /> : <LockOpen />}
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
