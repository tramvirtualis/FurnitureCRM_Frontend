import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

export const APP_TIMEZONE = 'Asia/Ho_Chi_Minh'

const vndFormatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })

// Tiền VND, ví dụ 15000000 → "15.000.000 ₫"
export function formatVND(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === '') return ''
  const value = typeof amount === 'string' ? Number(amount) : amount
  return Number.isFinite(value) ? vndFormatter.format(value) : ''
}

const compactFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

// Tiền rút gọn cho trục biểu đồ, ô số liệu: 137912000 → "137,9 tr", 1250000000 → "1,3 tỷ"
export function formatCompactVND(amount: number): string {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000_000) return `${compactFormatter.format(amount / 1_000_000_000)} tỷ`
  if (abs >= 1_000_000) return `${compactFormatter.format(amount / 1_000_000)} tr`
  if (abs >= 1_000) return `${compactFormatter.format(amount / 1_000)} nghìn`
  return compactFormatter.format(amount)
}

const daysFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

// Số ngày có một chữ số thập phân: 1.5 → "1,5 ngày"
export function formatDays(days: number): string {
  return `${daysFormatter.format(days)} ngày`
}

// Mốc thời gian từ backend (ISO, UTC) hiển thị theo giờ Việt Nam
export function formatDateTime(
  iso: string | null | undefined,
  pattern = 'DD/MM/YYYY HH:mm',
): string {
  if (!iso) return ''
  const d = dayjs(iso)
  return d.isValid() ? d.tz(APP_TIMEZONE).format(pattern) : ''
}
