import { Search } from 'lucide-react'
import OptionSelect, { type Option } from '@/components/common/OptionSelect'
import { Input } from '@/components/ui/input'
import { ROLE_LABELS, ROLES } from '@/features/auth'

const ROLE_OPTIONS: Option[] = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))
const STATUS_OPTIONS: Option[] = [
  { value: 'true', label: 'Đang hoạt động' },
  { value: 'false', label: 'Đã khóa' },
]

type Props = {
  keyword: string
  role: string
  teamId: string
  active: string
  teamOptions: Option[]
  onKeywordChange: (value: string) => void
  onRoleChange: (value: string) => void
  onTeamChange: (value: string) => void
  onActiveChange: (value: string) => void
}

// Giá trị '' là "tất cả"
export default function UserFilters(props: Props) {
  return (
    <div className="flex flex-col gap-2 lg:flex-row">
      <div className="relative flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          type="search"
          aria-label="Tìm nhân viên"
          placeholder="Tìm theo tên hoặc email"
          className="pl-8"
          value={props.keyword}
          onChange={(event) => props.onKeywordChange(event.target.value)}
        />
      </div>
      <OptionSelect
        aria-label="Lọc theo vai trò"
        className="lg:w-44"
        value={props.role}
        onChange={props.onRoleChange}
        options={ROLE_OPTIONS}
        emptyLabel="Mọi vai trò"
      />
      <OptionSelect
        aria-label="Lọc theo nhóm"
        className="lg:w-52"
        value={props.teamId}
        onChange={props.onTeamChange}
        options={props.teamOptions}
        emptyLabel="Mọi nhóm"
      />
      <OptionSelect
        aria-label="Lọc theo trạng thái"
        className="lg:w-44"
        value={props.active}
        onChange={props.onActiveChange}
        options={STATUS_OPTIONS}
        emptyLabel="Mọi trạng thái"
      />
    </div>
  )
}
