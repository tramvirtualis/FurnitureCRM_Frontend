import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatVND } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DashboardSummary } from '../types'
import RevenueChart from './RevenueChart'

/**
 * Tiền thu tháng này (số chính của trang) và 6 tháng gần nhất.
 * Không so "tăng/giảm %" với tháng trước: tháng này chưa hết nên so vậy luôn thấy giảm, gây hiểu sai.
 * Thay vào đó cho thấy đã đạt bao nhiêu phần so với cả tháng trước, một mốc có thật để hướng tới.
 */
export default function RevenueCard({ revenue }: { revenue: DashboardSummary['revenue'] }) {
  const { thisMonth, lastMonth } = revenue
  const percent = lastMonth > 0 ? Math.round((thisMonth / lastMonth) * 100) : null
  const passed = percent !== null && percent >= 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tiền thu theo tháng</CardTitle>
        <CardDescription>Phiếu thu trừ phiếu hoàn, không tính phiếu đã hủy</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-muted-foreground text-sm">Tháng này</p>
            <p className="text-5xl font-semibold tracking-tight">{formatVND(thisMonth)}</p>
          </div>
          {percent === null ? (
            <p className="text-muted-foreground text-sm">Tháng trước chưa có tiền thu.</p>
          ) : thisMonth <= 0 ? (
            // Thanh trống làm người xem ngại bắt đầu: chưa thu đồng nào thì chỉ nói mốc của tháng trước
            <p className="text-muted-foreground text-sm">
              Tháng này chưa có phiếu thu. Cả tháng trước thu {formatVND(lastMonth)}.
            </p>
          ) : (
            <div className="flex max-w-md flex-col gap-1.5">
              <div
                role="progressbar"
                aria-label="Tiền thu tháng này so với cả tháng trước"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(percent, 100)}
                className={cn(
                  'h-2 overflow-hidden rounded-full',
                  passed ? 'bg-success/15' : 'bg-primary/15',
                )}
              >
                <div
                  className={cn(
                    'h-full rounded-full transition-[width] duration-500',
                    passed ? 'bg-success' : 'bg-primary',
                  )}
                  style={{ width: `${Math.min(percent, 100)}%` }}
                />
              </div>
              <p className="text-sm">
                {passed ? (
                  <span className="text-success font-medium">
                    Đã vượt cả tháng trước ({formatVND(lastMonth)}).
                  </span>
                ) : (
                  <>
                    Đã bằng <span className="font-semibold">{percent}%</span> cả tháng trước (
                    {formatVND(lastMonth)}).
                  </>
                )}
              </p>
            </div>
          )}
        </div>
        <RevenueChart months={revenue.months} />
      </CardContent>
    </Card>
  )
}
