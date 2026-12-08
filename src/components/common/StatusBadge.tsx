import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'muted'

// Một trạng thái: chữ, sắc thái và icon; icon đi kèm để không phân biệt chỉ bằng màu
export type StatusStyle = { label: string; tone: StatusTone; icon: LucideIcon }

const VARIANT: Record<StatusTone, ComponentProps<typeof Badge>['variant']> = {
  neutral: 'outline',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  muted: 'outline',
}

// Nhãn trạng thái dùng chung; mỗi tính năng khai báo bảng trạng thái → StatusStyle
export default function StatusBadge({ style }: { style: StatusStyle }) {
  const Icon = style.icon
  return (
    <Badge
      variant={VARIANT[style.tone]}
      className={cn(style.tone === 'muted' && 'text-muted-foreground')}
    >
      <Icon aria-hidden />
      {style.label}
    </Badge>
  )
}
