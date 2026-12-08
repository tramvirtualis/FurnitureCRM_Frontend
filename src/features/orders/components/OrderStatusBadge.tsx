import { Ban, CircleCheck, FilePen, Truck } from 'lucide-react'
import StatusBadge, { type StatusStyle } from '@/components/common/StatusBadge'
import { ORDER_STATUS_LABELS } from '../labels'
import type { OrderStatus } from '../types'

const ORDER_STATUS_STYLES: Record<OrderStatus, StatusStyle> = {
  DRAFT: { label: ORDER_STATUS_LABELS.DRAFT, tone: 'neutral', icon: FilePen },
  CONFIRMED: { label: ORDER_STATUS_LABELS.CONFIRMED, tone: 'info', icon: CircleCheck },
  DELIVERED: { label: ORDER_STATUS_LABELS.DELIVERED, tone: 'success', icon: Truck },
  CANCELLED: { label: ORDER_STATUS_LABELS.CANCELLED, tone: 'muted', icon: Ban },
}

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge style={ORDER_STATUS_STYLES[status]} />
}
