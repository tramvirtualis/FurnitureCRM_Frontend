import { Badge } from '@/components/ui/badge'
import { ORDER_STATUS_LABELS } from '../labels'
import type { OrderStatus } from '../types'

const VARIANTS = {
  DRAFT: 'outline',
  CONFIRMED: 'secondary',
  DELIVERED: 'default',
  CANCELLED: 'outline',
} as const satisfies Record<OrderStatus, 'default' | 'secondary' | 'outline'>

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant={VARIANTS[status]}
      className={status === 'CANCELLED' ? 'text-muted-foreground line-through' : undefined}
    >
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  )
}
