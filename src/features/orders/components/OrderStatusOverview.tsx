import StatusDistribution from '@/components/common/StatusDistribution'
import { ORDER_STATUS_LABELS } from '../labels'
import { ORDER_STATUSES, type OrderStatus } from '../types'

// Nháp → xác nhận → giao là chuỗi có thứ tự: một sắc độ nhạt → đậm; đã hủy nằm ngoài chuỗi nên xám.
// Màu đã kiểm bằng validate_palette (xem --chart-stage-* trong styles/tokens.css)
const FILL: Record<OrderStatus, string> = {
  DRAFT: 'bg-chart-stage-1',
  CONFIRMED: 'bg-chart-stage-2',
  DELIVERED: 'bg-chart-stage-3',
  CANCELLED: 'bg-chart-neutral',
}

type Props = {
  counts: Record<OrderStatus, number>
  selected?: OrderStatus
  onSelect: (status: OrderStatus | undefined) => void
}

export default function OrderStatusOverview({ counts, selected, onSelect }: Props) {
  return (
    <StatusDistribution
      title="Phân bổ trạng thái"
      unit="đơn"
      items={ORDER_STATUSES.map((status) => ({
        key: status,
        label: ORDER_STATUS_LABELS[status],
        count: counts[status],
        fill: FILL[status],
      }))}
      selected={selected}
      onSelect={onSelect}
    />
  )
}
