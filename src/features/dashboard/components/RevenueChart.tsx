import { useState } from 'react'
import { formatCompactVND, formatVND } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { MonthlyAmount } from '../types'

const HEIGHT = 200
const TICKS = 4

// Mốc trục tròn số: 1, 2, 5 × 10^n đủ để chia max thành TICKS khoảng
function niceStep(max: number) {
  const raw = max / TICKS
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * power).find((candidate) => candidate >= raw)
  return step ?? 10 * power
}

// "2026-07" → "T7", tháng 1 thì kèm năm để thấy chỗ sang năm mới
function shortLabel(month: string) {
  const [year, m] = month.split('-')
  return m === '01' ? `T1/${year?.slice(2)}` : `T${Number(m)}`
}

const fullLabel = (month: string) => {
  const [year, m] = month.split('-')
  return `Tháng ${Number(m)}/${year}`
}

/**
 * Tiền thu theo tháng, dạng cột. Một dòng dữ liệu nên không có chú thích (tiêu đề thẻ đã nói rõ).
 * Theo skill dataviz: cột tối đa 24px, bo 4px ở đầu cột, vuông ở gốc; lưới mảnh, nhạt; chỉ ghi số trên
 * tháng hiện tại; các tháng trước nhạt hơn; rê chuột cả cột để xem số; có bảng ẩn cho trình đọc màn hình.
 */
export default function RevenueChart({ months }: { months: MonthlyAmount[] }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const max = Math.max(...months.map((m) => m.amount), 0)
  const step = max > 0 ? niceStep(max) : 1
  const top = max > 0 ? step * Math.ceil(max / step) : TICKS
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
  const current = months.length - 1

  return (
    <figure className="flex flex-col gap-2 pt-3">
      <div aria-hidden className="flex gap-3">
        {/* Trục dọc: chữ số dùng màu chữ phụ, không dùng màu dữ liệu */}
        <div className="relative w-12 shrink-0" style={{ height: HEIGHT }}>
          {max > 0 &&
            ticks.map((tick) => (
              <span
                key={tick}
                className="text-muted-foreground absolute right-0 -translate-y-1/2 text-[11px] tabular-nums"
                style={{ bottom: `${(tick / top) * 100}%` }}
              >
                {formatCompactVND(tick)}
              </span>
            ))}
        </div>

        <div className="relative flex-1" style={{ height: HEIGHT }}>
          {ticks.map((tick) => (
            <div
              key={tick}
              className={cn('absolute inset-x-0 h-px', tick === 0 ? 'bg-border' : 'bg-border/60')}
              style={{ bottom: `${(tick / top) * 100}%` }}
            />
          ))}

          <div className="absolute inset-0 flex">
            {months.map((month, index) => {
              const height = (month.amount / top) * 100
              return (
                <div
                  key={month.month}
                  // Cả cột là vùng rê chuột, lớn hơn thanh để dễ trúng
                  className="relative flex flex-1 cursor-default justify-center"
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {index === current && month.amount > 0 && (
                    <span
                      className="text-foreground absolute -translate-y-full pb-1 text-xs font-semibold tabular-nums"
                      style={{ bottom: `${height}%` }}
                    >
                      {formatCompactVND(month.amount)}
                    </span>
                  )}
                  <div
                    className={cn(
                      'absolute bottom-0 w-full max-w-6 rounded-t-[4px] transition-opacity',
                      index === current ? 'bg-primary' : 'bg-chart-stage-1',
                      hovered !== null && hovered !== index && 'opacity-50',
                    )}
                    style={{ height: `${height}%` }}
                  />
                  {hovered === index && (
                    <div
                      className="bg-popover text-popover-foreground pointer-events-none absolute z-10 mb-2 rounded-md border px-2.5 py-1.5 text-xs whitespace-nowrap shadow-md"
                      style={{ bottom: `${Math.max(height, 0)}%` }}
                    >
                      <div className="font-medium">{fullLabel(month.month)}</div>
                      <div className="text-muted-foreground tabular-nums">
                        {formatVND(month.amount)}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div aria-hidden className="flex gap-3">
        <div className="w-12 shrink-0" />
        <div className="flex flex-1">
          {months.map((month, index) => (
            <span
              key={month.month}
              className={cn(
                'flex-1 text-center text-xs',
                index === current ? 'text-foreground font-medium' : 'text-muted-foreground',
              )}
            >
              {shortLabel(month.month)}
            </span>
          ))}
        </div>
      </div>

      {/* Cùng số liệu dạng bảng cho trình đọc màn hình */}
      <table className="sr-only">
        <caption>Tiền thu theo tháng</caption>
        <thead>
          <tr>
            <th scope="col">Tháng</th>
            <th scope="col">Tiền thu</th>
          </tr>
        </thead>
        <tbody>
          {months.map((month) => (
            <tr key={month.month}>
              <th scope="row">{fullLabel(month.month)}</th>
              <td>{formatVND(month.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
