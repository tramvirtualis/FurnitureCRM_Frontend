import { Check, X } from 'lucide-react'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Order } from '../types'

type StepState = 'done' | 'current' | 'upcoming' | 'cancelled'

type Step = {
  title: string
  state: StepState
  at: string | null
  // Dòng phụ: người tạo, lý do hủy, việc sẽ xảy ra ở bước này
  detail?: string | null
}

// Tạo → xác nhận → giao; đơn hủy thì dừng ở bước hủy (kèm lý do)
function stepsOf(order: Order): Step[] {
  const created: Step = {
    title: 'Tạo đơn',
    state: 'done',
    at: order.createdAt,
    detail: order.createdByName,
  }
  if (order.status === 'CANCELLED') {
    return [
      created,
      ...(order.confirmedAt
        ? [{ title: 'Xác nhận', state: 'done' as const, at: order.confirmedAt }]
        : []),
      { title: 'Đã hủy', state: 'cancelled', at: order.cancelledAt, detail: order.cancelReason },
    ]
  }
  return [
    created,
    {
      title: 'Xác nhận',
      state: order.confirmedAt ? 'done' : 'current',
      at: order.confirmedAt,
      detail: order.confirmedAt ? 'Đã giữ hàng ở kho' : 'Giữ hàng ở kho, khóa sửa đơn',
    },
    {
      title: 'Giao hàng',
      state: order.deliveredAt ? 'done' : order.confirmedAt ? 'current' : 'upcoming',
      at: order.deliveredAt,
      detail: order.deliveredAt ? 'Đã xuất kho' : 'Xuất kho, ghi thẻ kho',
    },
  ]
}

const DOT: Record<StepState, string> = {
  done: 'bg-primary text-primary-foreground',
  current: 'bg-card text-primary ring-primary ring-2 ring-inset',
  upcoming: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
}

// Tiến trình đơn: mỗi bước một mốc, bước đang chờ được nhấn viền
export default function OrderProgress({ order }: { order: Order }) {
  const steps = stepsOf(order)

  return (
    <ol
      aria-label="Tiến trình đơn"
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => (
        <li
          key={step.title}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="relative flex flex-col items-center gap-2 text-center"
        >
          {/* Đường nối tới bước sau: đậm khi bước sau đã xong */}
          {index < steps.length - 1 && (
            <span
              aria-hidden
              className={cn(
                'absolute top-4 left-[calc(50%+1.25rem)] h-0.5 w-[calc(100%-2.5rem+0.5rem)] rounded-full',
                steps[index + 1]?.state === 'done' ? 'bg-primary' : 'bg-border',
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              'relative flex size-8 items-center justify-center rounded-full text-sm font-semibold',
              DOT[step.state],
            )}
          >
            {step.state === 'done' ? (
              <Check className="size-4" />
            ) : step.state === 'cancelled' ? (
              <X className="size-4" />
            ) : (
              index + 1
            )}
          </span>
          <div className="flex flex-col gap-0.5">
            <span
              className={cn(
                'text-sm font-medium',
                step.state === 'upcoming' && 'text-muted-foreground',
                step.state === 'cancelled' && 'text-destructive',
              )}
            >
              {step.title}
            </span>
            <span className="text-muted-foreground text-xs tabular-nums">
              {step.at
                ? formatDateTime(step.at)
                : step.state === 'current'
                  ? 'Đang chờ'
                  : 'Chưa tới'}
            </span>
            {step.detail && (
              <span className="text-muted-foreground text-xs text-balance">{step.detail}</span>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
