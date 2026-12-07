import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

// Radix Select không nhận giá trị rỗng nên dùng một giá trị riêng cho lựa chọn "không chọn"
const EMPTY = '__EMPTY__'

export type Option = { value: string; label: string }

type Props = {
  id?: string
  'aria-label'?: string
  // '' là đang ở lựa chọn "không chọn"
  value: string
  onChange: (value: string) => void
  options: Option[]
  // Có thì thêm lựa chọn "không chọn" (Tất cả / Chưa chia / Không thuộc nhóm...)
  emptyLabel?: string
  disabled?: boolean
  className?: string
}

// Ô chọn dùng chung cho form và bộ lọc
export default function OptionSelect({
  id,
  'aria-label': ariaLabel,
  value,
  onChange,
  options,
  emptyLabel,
  disabled,
  className,
}: Props) {
  return (
    <Select
      value={value === '' ? EMPTY : value}
      onValueChange={(next) => onChange(next === EMPTY ? '' : next)}
      disabled={disabled}
    >
      <SelectTrigger id={id} aria-label={ariaLabel} className={cn('w-full', className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {emptyLabel !== undefined && <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
