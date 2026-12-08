import StatusDistribution from '@/components/common/StatusDistribution'
import { STATUS_LABELS } from '../labels'
import { CUSTOMER_STATUSES, type CustomerStatus } from '../types'

// Tiềm năng → đã mua là hai bước có thứ tự (nhạt → đậm); ngừng chăm sóc nằm ngoài chuỗi nên xám.
// Màu đã kiểm bằng validate_palette (xem --chart-stage-* trong styles/tokens.css)
const FILL: Record<CustomerStatus, string> = {
  LEAD: 'bg-chart-stage-1',
  CUSTOMER: 'bg-chart-stage-2',
  INACTIVE: 'bg-chart-neutral',
}

type Props = {
  counts: Record<CustomerStatus, number>
  selected?: CustomerStatus
  onSelect: (status: CustomerStatus | undefined) => void
}

export default function CustomerStatusOverview({ counts, selected, onSelect }: Props) {
  return (
    <StatusDistribution
      title="Phân bổ khách hàng"
      unit="khách"
      items={CUSTOMER_STATUSES.map((status) => ({
        key: status,
        label: STATUS_LABELS[status],
        count: counts[status],
        fill: FILL[status],
      }))}
      selected={selected}
      onSelect={onSelect}
    />
  )
}
