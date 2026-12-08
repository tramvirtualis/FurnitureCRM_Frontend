import { useId, useState } from 'react'
import { cn } from '@/lib/utils'

export type DistributionItem<K extends string> = {
  key: K
  label: string
  count: number
  // Class nền của đoạn, ví dụ bg-chart-stage-1. Bước có thứ tự dùng --chart-stage-*,
  // trạng thái ngoài chuỗi (đã hủy, ngừng) dùng --chart-neutral
  fill: string
}

type Props<K extends string> = {
  title: string
  // Đơn vị đếm: "đơn", "khách"...
  unit: string
  items: DistributionItem<K>[]
  // Trạng thái đang lọc; undefined là xem tất cả
  selected?: K
  onSelect: (key: K | undefined) => void
}

const percentOf = (count: number, total: number) => (total ? Math.round((count / total) * 100) : 0)

/**
 * Phân bổ theo trạng thái: thanh xếp chồng (phần trên tổng) kèm chú thích có số đếm.
 * Chú thích là nút lọc và là nơi đọc số chính xác (không phụ thuộc màu); thanh có tooltip khi rê chuột.
 * Theo skill dataviz: khe 2px giữa các đoạn, bo 4px hai đầu, vùng rê chuột lớn hơn thanh.
 */
export default function StatusDistribution<K extends string>({
  title,
  unit,
  items,
  selected,
  onSelect,
}: Props<K>) {
  const [hovered, setHovered] = useState<K | null>(null)
  const headingId = useId()
  const total = items.reduce((sum, item) => sum + item.count, 0)
  const visible = items.filter((item) => item.count > 0)
  // Đoạn được nhấn: đang rê chuột, không thì trạng thái đang lọc
  const focus = hovered ?? selected ?? null
  const toggle = (key: K) => onSelect(selected === key ? undefined : key)

  // Vị trí giữa mỗi đoạn (%) để đặt tooltip ngay trên đoạn đó
  const centers = new Map<K, number>()
  let start = 0
  for (const item of visible) {
    const width = (item.count / total) * 100
    centers.set(item.key, start + width / 2)
    start += width
  }
  const hoveredItem = visible.find((item) => item.key === hovered)

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={headingId} className="text-sm font-medium">
          {title}
        </h2>
        <p className="text-muted-foreground text-sm">
          <span className="text-foreground font-semibold">{total}</span> {unit}
        </p>
      </div>

      {/* Chỉ để nhìn và rê chuột; số liệu đọc được ở chú thích bên dưới */}
      <div aria-hidden className="relative">
        {total === 0 ? (
          <div className="bg-muted h-3 rounded-[4px]" />
        ) : (
          <div className="flex gap-0.5">
            {visible.map((item, index) => (
              <div
                key={item.key}
                style={{ flexGrow: item.count }}
                className="-my-1.5 cursor-pointer py-1.5"
                onMouseEnter={() => setHovered(item.key)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => toggle(item.key)}
              >
                <div
                  className={cn(
                    'h-3 transition-opacity',
                    item.fill,
                    index === 0 && 'rounded-l-[4px]',
                    index === visible.length - 1 && 'rounded-r-[4px]',
                    focus && focus !== item.key && 'opacity-35',
                  )}
                />
              </div>
            ))}
          </div>
        )}
        {hoveredItem && (
          <div
            className="bg-popover text-popover-foreground pointer-events-none absolute bottom-full z-10 mb-2 -translate-x-1/2 rounded-md border px-2.5 py-1.5 text-xs whitespace-nowrap shadow-md"
            style={{ left: `${centers.get(hoveredItem.key) ?? 50}%` }}
          >
            <span className="font-medium">{hoveredItem.label}</span>
            <span className="text-muted-foreground">
              {' '}
              · {hoveredItem.count} {unit} · {percentOf(hoveredItem.count, total)}%
            </span>
          </div>
        )}
      </div>

      <ul className="flex flex-wrap gap-2" aria-label="Lọc theo trạng thái">
        <li>
          <LegendChip
            label="Tất cả"
            count={total}
            pressed={!selected}
            onClick={() => onSelect(undefined)}
          />
        </li>
        {items.map((item) => (
          <li key={item.key}>
            <LegendChip
              label={item.label}
              count={item.count}
              percent={percentOf(item.count, total)}
              swatch={item.fill}
              pressed={selected === item.key}
              onClick={() => toggle(item.key)}
              onHover={(on) => setHovered(on ? item.key : null)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

function LegendChip({
  label,
  count,
  percent,
  swatch,
  pressed,
  onClick,
  onHover,
}: {
  label: string
  count: number
  percent?: number
  swatch?: string
  pressed: boolean
  onClick: () => void
  onHover?: (on: boolean) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      onFocus={() => onHover?.(true)}
      onBlur={() => onHover?.(false)}
      className={cn(
        'focus-visible:ring-ring inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors outline-none focus-visible:ring-2',
        pressed ? 'border-primary bg-accent text-accent-foreground' : 'bg-card hover:bg-accent/60',
      )}
    >
      {swatch && <span aria-hidden className={cn('size-2.5 rounded-[3px]', swatch)} />}
      {label}
      <span className="font-semibold tabular-nums">{count}</span>
      {percent !== undefined && (
        <span className="text-muted-foreground text-xs tabular-nums">{percent}%</span>
      )}
    </button>
  )
}
