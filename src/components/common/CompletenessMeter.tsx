import { Check, CircleCheck, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export type CompletenessItem = {
  label: string
  done: boolean
  // Có thì mục còn thiếu hiện nút để điền ngay; không có (không đủ quyền) thì chỉ liệt kê
  onAdd?: () => void
}

type Props = {
  title: string
  items: CompletenessItem[]
  className?: string
}

/**
 * Thước độ đầy đủ của một hồ sơ, kèm danh sách mục còn thiếu bấm vào là điền.
 * Đặt ở cột bên hoặc phía dưới, không đặt trên đầu form: thanh % ở đầu làm người dùng bỏ dở nhiều hơn.
 * Mục bắt buộc (đã có sẵn) được tính là xong nên thước không bắt đầu từ 0, nhưng chỉ đếm dữ liệu thật,
 * không cộng tiến độ giả.
 */
export default function CompletenessMeter({ title, items, className }: Props) {
  const done = items.filter((item) => item.done).length
  const percent = Math.round((done / items.length) * 100)
  const complete = done === items.length
  // Mục còn thiếu lên trước: việc cần làm nằm ngay dưới thước
  const ordered = [...items.filter((item) => !item.done), ...items.filter((item) => item.done)]

  return (
    <section aria-label={title} className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-heading text-lg font-semibold tracking-tight">{title}</h2>
        <span className="text-muted-foreground text-sm tabular-nums">
          {done}/{items.length} mục
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${done} trên ${items.length} mục`}
        className={cn(
          'h-2 overflow-hidden rounded-full',
          complete ? 'bg-success/15' : 'bg-primary/15',
        )}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500',
            complete ? 'bg-success' : 'bg-primary',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      {complete ? (
        <p className="text-success flex items-center gap-1.5 text-sm font-medium">
          <CircleCheck className="size-4" aria-hidden />
          Hồ sơ đã đầy đủ
        </p>
      ) : (
        <p className="text-sm">
          Còn <span className="font-semibold">{items.length - done} mục</span> nữa là đầy đủ.
        </p>
      )}

      <ul className="flex flex-col gap-1">
        {ordered.map((item) => (
          <li key={item.label} className="flex min-h-8 items-center gap-2.5 text-sm">
            {item.done ? (
              <span
                aria-hidden
                className="bg-success-soft text-success flex size-5 shrink-0 items-center justify-center rounded-full"
              >
                <Check className="size-3" />
              </span>
            ) : (
              <span
                aria-hidden
                className="border-muted-foreground/40 size-5 shrink-0 rounded-full border border-dashed"
              />
            )}
            <span className={cn('flex-1', item.done && 'text-muted-foreground')}>
              {item.label}
              <span className="sr-only">{item.done ? ': đã có' : ': còn thiếu'}</span>
            </span>
            {!item.done && item.onAdd && (
              <button
                type="button"
                onClick={item.onAdd}
                aria-label={`Thêm ${item.label.toLowerCase()}`}
                className="text-primary hover:bg-accent focus-visible:ring-ring inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium outline-none focus-visible:ring-2"
              >
                <Plus className="size-3.5" aria-hidden />
                Thêm
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
