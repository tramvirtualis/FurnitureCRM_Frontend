import { CircleCheck, CircleDashed, CircleDot, Undo2 } from 'lucide-react'
import StatusBadge, { type StatusStyle } from '@/components/common/StatusBadge'
import { PAYMENT_STATUS_LABELS } from '../labels'
import type { PaymentStatus } from '../types'

const STYLES: Record<PaymentStatus, StatusStyle> = {
  UNPAID: { label: PAYMENT_STATUS_LABELS.UNPAID, tone: 'neutral', icon: CircleDashed },
  PARTIALLY_PAID: { label: PAYMENT_STATUS_LABELS.PARTIALLY_PAID, tone: 'warning', icon: CircleDot },
  PAID: { label: PAYMENT_STATUS_LABELS.PAID, tone: 'success', icon: CircleCheck },
  REFUND_DUE: { label: PAYMENT_STATUS_LABELS.REFUND_DUE, tone: 'danger', icon: Undo2 },
}

export default function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <StatusBadge style={STYLES[status]} />
}
