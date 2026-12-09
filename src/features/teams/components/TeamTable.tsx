import { Pencil, Trash2, Users } from 'lucide-react'
import { Link } from 'react-router'
import InitialsAvatar from '@/components/common/InitialsAvatar'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Team } from '../types'

type Props = {
  teams: Team[]
  // Chỉ ADMIN được sửa / xóa
  canManage: boolean
  onEdit: (team: Team) => void
  onDelete: (team: Team) => void
}

export default function TeamTable({ teams, canManage, onEdit, onDelete }: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tên nhóm</TableHead>
          <TableHead>Chi nhánh</TableHead>
          <TableHead>Trưởng nhóm</TableHead>
          <TableHead className="text-right">Thành viên</TableHead>
          {canManage && <TableHead className="w-24" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {teams.map((team) => (
          <TableRow key={team.id}>
            <TableCell className="font-medium">{team.name}</TableCell>
            <TableCell>{team.storeName ?? `#${team.storeId}`}</TableCell>
            <TableCell>
              {team.managerName ? (
                <div className="flex items-center gap-2.5">
                  <InitialsAvatar name={team.managerName} />
                  {team.managerName}
                </div>
              ) : (
                <span className="text-warning text-sm">Chưa có trưởng nhóm</span>
              )}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              <Link
                to={`/users?teamId=${team.id}`}
                className="hover:bg-accent inline-flex items-center gap-1.5 rounded-md px-2 py-1 hover:underline"
              >
                <Users className="text-muted-foreground size-3.5" aria-hidden />
                {team.memberCount}
              </Link>
            </TableCell>
            {canManage && (
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Sửa nhóm ${team.name}`}
                  onClick={() => onEdit(team)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Xóa nhóm ${team.name}`}
                  onClick={() => onDelete(team)}
                >
                  <Trash2 />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
