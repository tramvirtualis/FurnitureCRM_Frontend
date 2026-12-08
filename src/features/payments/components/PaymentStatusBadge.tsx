import { Badge } from '@/components/ui/badge'
import { PAYMENT_STATUS_LABELS } from '../labels'
import type { PaymentStatus } from '../types'

const VARIANTS = {
  UNPAID: 'outline',
  PARTIALLY_PAID: 'secondary',
  PAID: 'default',
  REFUND_DUE: 'destructive',
} as const satisfies Record<PaymentStatus, 'default' | 'secondary' | 'outline' | 'destructive'>

export default function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge variant={VARIANTS[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>
}
