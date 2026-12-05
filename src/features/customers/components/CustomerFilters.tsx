import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SOURCE_LABELS, STATUS_LABELS } from '../labels'
import {
  CUSTOMER_SOURCES,
  CUSTOMER_STATUSES,
  type CustomerSource,
  type CustomerStatus,
} from '../types'

// Radix Select không nhận giá trị rỗng nên dùng một giá trị riêng cho "Tất cả"
const ALL = 'ALL'

type Props = {
  keyword: string
  source: CustomerSource | undefined
  status: CustomerStatus | undefined
  onKeywordChange: (keyword: string) => void
  onSourceChange: (source: CustomerSource | undefined) => void
  onStatusChange: (status: CustomerStatus | undefined) => void
}

export default function CustomerFilters({
  keyword,
  source,
  status,
  onKeywordChange,
  onSourceChange,
  onStatusChange,
}: Props) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          type="search"
          aria-label="Tìm khách hàng"
          placeholder="Tìm theo tên, email, số điện thoại"
          className="pl-8"
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
        />
      </div>
      <Select
        value={source ?? ALL}
        onValueChange={(value) =>
          onSourceChange(value === ALL ? undefined : (value as CustomerSource))
        }
      >
        <SelectTrigger aria-label="Lọc theo nguồn" className="sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Mọi nguồn</SelectItem>
          {CUSTOMER_SOURCES.map((value) => (
            <SelectItem key={value} value={value}>
              {SOURCE_LABELS[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={status ?? ALL}
        onValueChange={(value) =>
          onStatusChange(value === ALL ? undefined : (value as CustomerStatus))
        }
      >
        <SelectTrigger aria-label="Lọc theo trạng thái" className="sm:w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Mọi trạng thái</SelectItem>
          {CUSTOMER_STATUSES.map((value) => (
            <SelectItem key={value} value={value}>
              {STATUS_LABELS[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
