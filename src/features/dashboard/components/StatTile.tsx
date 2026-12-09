import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

type Props = {
  label: string
  value: string
  // Dòng nhỏ dưới số: số đơn, so với tháng trước...
  detail?: ReactNode
  icon: LucideIcon
  // Có việc cần xử lý (cần hoàn tiền...): icon đổi sang màu cảnh báo, kèm chữ ở detail
  attention?: boolean
  // Bấm vào ô là mở danh sách tương ứng
  to: string
}

// Ô số liệu: nhãn, số, dòng phụ; cả ô là link tới danh sách để xử lý ngay
export default function StatTile({ label, value, detail, icon: Icon, attention, to }: Props) {
  return (
    <Link
      to={to}
      className="group bg-card shadow-card focus-visible:ring-ring hover:border-primary/40 flex flex-col gap-3 rounded-lg border p-5 transition-colors outline-none focus-visible:ring-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-sm">{label}</span>
        <span
          aria-hidden
          className={cn(
            'flex size-8 items-center justify-center rounded-full',
            attention ? 'bg-warning-soft text-warning' : 'bg-brand-soft text-brand-soft-foreground',
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <span className="text-2xl font-semibold tracking-tight">{value}</span>
      <span className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
        <span>{detail}</span>
        <ChevronRight
          aria-hidden
          className="size-4 opacity-0 transition-opacity group-hover:opacity-100"
        />
      </span>
    </Link>
  )
}
