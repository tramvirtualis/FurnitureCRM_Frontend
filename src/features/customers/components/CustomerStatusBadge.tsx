import { CircleOff, UserCheck, UserSearch } from 'lucide-react'
import StatusBadge, { type StatusStyle } from '@/components/common/StatusBadge'
import { STATUS_LABELS } from '../labels'
import type { CustomerStatus } from '../types'

const STYLES: Record<CustomerStatus, StatusStyle> = {
  LEAD: { label: STATUS_LABELS.LEAD, tone: 'info', icon: UserSearch },
  CUSTOMER: { label: STATUS_LABELS.CUSTOMER, tone: 'success', icon: UserCheck },
  INACTIVE: { label: STATUS_LABELS.INACTIVE, tone: 'muted', icon: CircleOff },
}

export default function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return <StatusBadge style={STYLES[status]} />
}
