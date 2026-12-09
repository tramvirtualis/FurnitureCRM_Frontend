import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCompactVND } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DashboardSummary } from '../types'

type Props = {
  items: DashboardSummary['revenueByStore']
  // Chi nhánh đang lọc: làm nổi thanh của nó, các thanh khác mờ đi
  selectedStoreId?: number
}

/**
 * So doanh thu giữa các chi nhánh: thanh ngang xếp hạng, một màu (cùng một chuỗi số, khác nhau ở độ dài).
 * Backend đã xếp nhiều trước và luôn trả đủ chi nhánh, kể cả khi đang lọc một chi nhánh.
 */
export default function RevenueByStoreCard({ items, selectedStoreId }: Props) {
  const max = Math.max(...items.map((item) => item.amount), 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Doanh thu theo chi nhánh</CardTitle>
        <CardDescription>6 tháng gần nhất, đã trừ phiếu hoàn</CardDescription>
      </CardHeader>
      <CardContent>
        <ul aria-label="Doanh thu theo chi nhánh" className="flex flex-col gap-3">
          {items.map((item) => {
            const dimmed = selectedStoreId !== undefined && item.storeId !== selectedStoreId
            return (
              <li
                key={item.storeId}
                className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm"
              >
                <span
                  className={cn('truncate', dimmed ? 'text-muted-foreground' : 'font-medium')}
                  title={item.storeName}
                >
                  {item.storeName}
                </span>
                <div aria-hidden className="bg-muted h-3 rounded-[4px]">
                  {item.amount > 0 && (
                    <div
                      className={cn(
                        'bg-chart-cat-1 h-3 rounded-[4px] transition-opacity',
                        dimmed && 'opacity-35',
                      )}
                      style={{ width: `${(item.amount / max) * 100}%` }}
                    />
                  )}
                </div>
                <span
                  className={cn('tabular-nums', dimmed ? 'text-muted-foreground' : 'font-medium')}
                >
                  {item.amount > 0 ? formatCompactVND(item.amount) : 'Chưa có'}
                </span>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
