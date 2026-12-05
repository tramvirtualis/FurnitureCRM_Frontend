import { Badge } from '@/components/ui/badge'
import { STATUS_LABELS } from '../labels'
import type { CustomerStatus } from '../types'

const VARIANTS = {
  LEAD: 'secondary',
  CUSTOMER: 'default',
  INACTIVE: 'outline',
} as const satisfies Record<CustomerStatus, 'default' | 'secondary' | 'outline'>

export default function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return <Badge variant={VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
}
