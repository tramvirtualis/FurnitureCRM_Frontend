import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCompactVND, formatDays } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DashboardSummary } from '../types'

const percentOf = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0

// Một hàng thanh ngang: nhãn và số bên trái, thanh tỷ lệ với số lớn nhất, chữ dùng màu chữ
function BarRow({
  label,
  value,
  detail,
  ratio,
  fill,
}: {
  label: string
  value: string
  detail?: string
  ratio: number
  fill: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="tabular-nums">
          <span className="font-semibold">{value}</span>
          {detail && <span className="text-muted-foreground ml-1.5 text-xs">{detail}</span>}
        </span>
      </div>
      <div aria-hidden className="bg-muted h-2.5 overflow-hidden rounded-[4px]">
        <div
          className={cn('h-full rounded-[4px]', fill)}
          style={{ width: `${Math.min(Math.max(ratio, 0), 1) * 100}%` }}
        />
      </div>
    </div>
  )
}

/**
 * Phễu khách tạo trong 6 tháng: bao nhiêu đã mua. Khách mới → đã mua là hai bước có thứ tự nên dùng
 * hai bậc của cùng một sắc độ. Số chuyển đổi theo tháng lấy từ lịch sử trạng thái.
 */
export function CustomerFunnelCard({ funnel }: { funnel: DashboardSummary['customerFunnel'] }) {
  const rate = percentOf(funnel.customers, funnel.total)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chuyển đổi khách hàng</CardTitle>
        <CardDescription>Khách tạo trong 6 tháng gần nhất</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {funnel.total === 0 ? (
          <p className="text-muted-foreground text-sm">Chưa có khách mới trong 6 tháng.</p>
        ) : (
          <>
            <p>
              <span className="text-3xl font-semibold tracking-tight">{rate}%</span>
              <span className="text-muted-foreground ml-2 text-sm">khách mới đã mua hàng</span>
            </p>
            <div className="flex flex-col gap-3">
              <BarRow
                label="Khách mới"
                value={String(funnel.total)}
                ratio={1}
                fill="bg-chart-stage-1"
              />
              <BarRow
                label="Đã mua"
                value={String(funnel.customers)}
                ratio={funnel.customers / funnel.total}
                fill="bg-chart-stage-2"
              />
            </div>
            <p className="text-muted-foreground text-xs">
              Còn {funnel.leads} khách đang chăm sóc, {funnel.inactive} khách ngừng chăm sóc.
            </p>
          </>
        )}
        <dl className="grid grid-cols-2 gap-3 border-t pt-4 text-sm">
          <div>
            <dt className="text-muted-foreground text-xs">Chốt được tháng này</dt>
            <dd className="font-semibold">
              {funnel.convertedThisMonth} khách
              <span className="text-muted-foreground block text-xs font-normal">
                Tháng trước {funnel.convertedLastMonth} khách
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Thời gian chốt trung bình</dt>
            <dd className="font-semibold">
              {funnel.avgDaysToConvert === null ? (
                <span className="text-muted-foreground font-normal">Chưa đủ dữ liệu</span>
              ) : (
                formatDays(funnel.avgDaysToConvert)
              )}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}

/**
 * Số ngày trung bình ở mỗi giai đoạn của đơn, dạng thanh ngang cùng một màu (một đại lượng, nhiều giai đoạn):
 * giai đoạn nào lâu nhất nhìn là thấy, để biết chỗ cần đẩy nhanh.
 */
export function OrderCycleCard({ cycle }: { cycle: DashboardSummary['orderCycle'] }) {
  const stages = [
    {
      label: 'Tạo đơn → xác nhận',
      days: cycle.avgDaysToConfirm,
      count: cycle.confirmedCount,
    },
    {
      label: 'Xác nhận → giao hàng',
      days: cycle.avgDaysToDeliver,
      count: cycle.deliveredCount,
    },
  ]
  const longest = Math.max(...stages.map((stage) => stage.days ?? 0), 0)
  const total =
    cycle.avgDaysToConfirm !== null && cycle.avgDaysToDeliver !== null
      ? cycle.avgDaysToConfirm + cycle.avgDaysToDeliver
      : null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thời gian xử lý đơn</CardTitle>
        <CardDescription>Trung bình 6 tháng gần nhất</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {total !== null && (
          <p>
            <span className="text-3xl font-semibold tracking-tight">{formatDays(total)}</span>
            <span className="text-muted-foreground ml-2 text-sm">từ lúc tạo đến lúc giao</span>
          </p>
        )}
        <div className="flex flex-col gap-3">
          {stages.map((stage) =>
            stage.days === null ? (
              <div key={stage.label} className="flex justify-between gap-3 text-sm">
                <span>{stage.label}</span>
                <span className="text-muted-foreground">Chưa có đơn</span>
              </div>
            ) : (
              <BarRow
                key={stage.label}
                label={stage.label}
                value={formatDays(stage.days)}
                detail={`${stage.count} đơn`}
                ratio={longest > 0 ? stage.days / longest : 0}
                fill="bg-primary"
              />
            ),
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Tỷ lệ tiền đã thu trên các đơn đã giao; thu đủ thì thanh chuyển xanh
export function CollectionCard({ collection }: { collection: DashboardSummary['collection'] }) {
  const rate = percentOf(collection.collected, collection.billed)
  const owed = collection.billed - collection.collected
  const complete = collection.billed > 0 && owed <= 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thu tiền đơn đã giao</CardTitle>
        <CardDescription>Các đơn giao trong 6 tháng gần nhất</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {collection.orderCount === 0 ? (
          <p className="text-muted-foreground text-sm">Chưa có đơn nào được giao trong 6 tháng.</p>
        ) : (
          <>
            <p>
              <span className="text-3xl font-semibold tracking-tight">{rate}%</span>
              <span className="text-muted-foreground ml-2 text-sm">đã thu</span>
            </p>
            <div
              role="progressbar"
              aria-label="Tỷ lệ đã thu của đơn đã giao"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(rate, 100)}
              className={cn(
                'h-2.5 overflow-hidden rounded-full',
                complete ? 'bg-success/15' : 'bg-primary/15',
              )}
            >
              <div
                className={cn('h-full rounded-full', complete ? 'bg-success' : 'bg-primary')}
                style={{ width: `${Math.min(rate, 100)}%` }}
              />
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground text-xs">Đã thu</dt>
                <dd className="font-semibold tabular-nums">
                  {formatCompactVND(collection.collected)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs">Tổng {collection.orderCount} đơn</dt>
                <dd className="font-semibold tabular-nums">
                  {formatCompactVND(collection.billed)}
                </dd>
              </div>
            </dl>
            <p className={cn('text-sm', complete ? 'text-success' : 'text-warning')}>
              {complete
                ? 'Các đơn đã giao đều đã thu đủ.'
                : `Còn ${formatCompactVND(owed)} chưa thu ở các đơn đã giao.`}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
