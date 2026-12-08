import { Inbox, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = {
  title: string
  description?: string
  action?: ReactNode
  // Biểu tượng hợp với nội dung (không có thì dùng hộp thư rỗng)
  icon?: LucideIcon
}

export default function EmptyState({ title, description, action, icon: Icon = Inbox }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
      <span
        aria-hidden
        className="bg-brand-soft text-brand-soft-foreground mb-1 flex size-11 items-center justify-center rounded-full"
      >
        <Icon className="size-5" />
      </span>
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="text-muted-foreground max-w-sm text-sm">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
