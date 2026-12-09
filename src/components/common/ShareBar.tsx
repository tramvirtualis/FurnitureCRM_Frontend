import { useState } from 'react'
import { cn } from '@/lib/utils'

export type ShareItem = {
  key: string
  label: string
  value: number
  // Số hiển thị ở chú thích và tooltip (đã định dạng: tiền, số khách...)
  display: string
  // Class nền, ví dụ bg-chart-cat-1. Gán theo thứ tự nhóm cố định, nhóm "Khác" dùng bg-chart-neutral
  fill: string
}

type Props = {
  items: ShareItem[]
  // Nói tổng là gì cho trình đọc màn hình, ví dụ "Tiền thu theo hình thức"
  label: string
}

const percentOf = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0)

/**
 * Cơ cấu phần trên tổng: thanh xếp chồng 100% kèm chú thích có số và phần trăm.
 * Theo skill dataviz: dùng thanh thay cho biểu đồ tròn (so chiều dài dễ hơn so góc); khe 2px giữa các đoạn,
 * bo 4px hai đầu; chữ dùng màu chữ, màu nhóm chỉ nằm ở ô màu cạnh tên; chú thích là bảng số để đọc chính xác.
 */
export default function ShareBar({ items, label }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)
  const total = items.reduce((sum, item) => sum + Math.max(item.value, 0), 0)
  const visible = items.filter((item) => item.value > 0)

  return (
    <div className="flex flex-col gap-4">
      <div aria-hidden className="flex gap-0.5">
        {total === 0 ? (
          <div className="bg-muted h-3 flex-1 rounded-[4px]" />
        ) : (
          visible.map((item, index) => (
            <div
              key={item.key}
              title={`${item.label}: ${item.display} (${percentOf(item.value, total)}%)`}
              style={{ flexGrow: item.value }}
              className="-my-1.5 py-1.5"
              onMouseEnter={() => setHovered(item.key)}
              onMouseLeave={() => setHovered(null)}
            >
              <div
                className={cn(
                  'h-3 transition-opacity',
                  item.fill,
                  index === 0 && 'rounded-l-[4px]',
                  index === visible.length - 1 && 'rounded-r-[4px]',
                  hovered && hovered !== item.key && 'opacity-35',
                )}
              />
            </div>
          ))
        )}
      </div>

      <table className="w-full text-sm">
        <caption className="sr-only">{label}</caption>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.key}
              onMouseEnter={() => setHovered(item.key)}
              onMouseLeave={() => setHovered(null)}
              className={cn(
                'transition-opacity',
                hovered && hovered !== item.key && 'opacity-50',
                item.value <= 0 && 'text-muted-foreground',
              )}
            >
              <th scope="row" className="py-1 text-left font-normal">
                <span className="flex items-center gap-2">
                  <span aria-hidden className={cn('size-2.5 shrink-0 rounded-[3px]', item.fill)} />
                  {item.label}
                </span>
              </th>
              <td className="py-1 text-right font-medium tabular-nums">{item.display}</td>
              <td className="text-muted-foreground w-12 py-1 text-right text-xs tabular-nums">
                {percentOf(item.value, total)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
