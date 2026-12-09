import ShareBar from '@/components/common/ShareBar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SOURCE_LABELS, type CustomerSource } from '@/features/customers'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/features/payments'
import { formatCompactVND } from '@/lib/format'
import type { DashboardSummary } from '../types'

// Màu đi theo nhóm (không theo thứ hạng) để lọc hay đổi số không làm đổi màu của nhóm.
// Thứ tự màu trong --chart-cat-* đã kiểm để các cặp kề nhau phân biệt được
const METHOD_FILL: Record<PaymentMethod, string> = {
  CASH: 'bg-chart-cat-1',
  BANK_TRANSFER: 'bg-chart-cat-2',
  CARD: 'bg-chart-cat-3',
}

const SOURCE_FILL: Record<CustomerSource, string> = {
  FACEBOOK: 'bg-chart-cat-1',
  TIKTOK: 'bg-chart-cat-2',
  WEBSITE: 'bg-chart-cat-3',
  REFERRAL: 'bg-chart-cat-4',
  SHOWROOM: 'bg-chart-cat-5',
  OTHER: 'bg-chart-neutral',
}

export function RevenueByMethodCard({ items }: { items: DashboardSummary['revenueByMethod'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tiền thu theo hình thức</CardTitle>
        <CardDescription>6 tháng gần nhất, đã trừ phiếu hoàn</CardDescription>
      </CardHeader>
      <CardContent>
        <ShareBar
          label="Tiền thu theo hình thức"
          items={items.map(({ method, amount }) => ({
            key: method,
            label: PAYMENT_METHOD_LABELS[method],
            value: amount,
            display: amount > 0 ? formatCompactVND(amount) : 'Chưa có',
            fill: METHOD_FILL[method],
          }))}
        />
      </CardContent>
    </Card>
  )
}

export function CustomersBySourceCard({ items }: { items: DashboardSummary['customersBySource'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Khách theo nguồn</CardTitle>
        <CardDescription>Khách đang chăm sóc, để biết kênh nào mang khách về</CardDescription>
      </CardHeader>
      <CardContent>
        <ShareBar
          label="Khách theo nguồn"
          items={items.map(({ source, count }) => ({
            key: source,
            label: SOURCE_LABELS[source],
            value: count,
            display: count > 0 ? `${count} khách` : 'Chưa có',
            fill: SOURCE_FILL[source],
          }))}
        />
      </CardContent>
    </Card>
  )
}
