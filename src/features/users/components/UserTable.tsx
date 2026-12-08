import { CircleCheck, KeyRound, Lock, LockOpen, Pencil } from 'lucide-react'
import InitialsAvatar from '@/components/common/InitialsAvatar'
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
import { ROLE_LABELS } from '@/features/auth'
import { formatDateTime } from '@/lib/format'
import type { User } from '../types'

type Props = {
  users: User[]
  // Chỉ ADMIN có các nút thao tác
  canManage: boolean
  onEdit: (user: User) => void
  onResetPassword: (user: User) => void
  onToggleActive: (user: User) => void
}

const ACTIVE: StatusStyle = { label: 'Đang hoạt động', tone: 'success', icon: CircleCheck }
const LOCKED: StatusStyle = { label: 'Đã khóa', tone: 'muted', icon: Lock }

export default function UserTable({
  users,
  canManage,
  onEdit,
  onResetPassword,
  onToggleActive,
}: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Họ tên</TableHead>
          <TableHead>Vai trò</TableHead>
          <TableHead>Nhóm</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead className="text-right">Ngày tạo</TableHead>
          {canManage && <TableHead className="w-32" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id} className={user.active ? undefined : 'text-muted-foreground'}>
            <TableCell>
              <div className="flex items-center gap-2.5">
                <InitialsAvatar
                  name={user.fullName}
                  className={user.active ? undefined : 'opacity-50'}
                />
                <div className="min-w-0">
                  <div className="font-medium">{user.fullName}</div>
                  <div className="text-muted-foreground truncate text-xs">{user.email}</div>
                </div>
              </div>
            </TableCell>
            <TableCell>{ROLE_LABELS[user.role]}</TableCell>
            <TableCell>
              {user.teamName ?? <span className="text-muted-foreground">Chưa có nhóm</span>}
            </TableCell>
            <TableCell>
              <StatusBadge style={user.active ? ACTIVE : LOCKED} />
            </TableCell>
            <TableCell className="text-muted-foreground text-right tabular-nums">
              {formatDateTime(user.createdAt, 'DD/MM/YYYY')}
            </TableCell>
            {canManage && (
              <TableCell className="text-right whitespace-nowrap">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Sửa ${user.fullName}`}
                  onClick={() => onEdit(user)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Đặt lại mật khẩu cho ${user.fullName}`}
                  onClick={() => onResetPassword(user)}
                >
                  <KeyRound />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${user.active ? 'Khóa' : 'Mở khóa'} ${user.fullName}`}
                  onClick={() => onToggleActive(user)}
                >
                  {user.active ? <Lock /> : <LockOpen />}
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
