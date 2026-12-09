import { formatCompactVND, formatDateTime, formatDays, formatVND } from '@/lib/format'

// Intl dùng khoảng trắng không ngắt (U+00A0) trước ₫; chuẩn hóa để so sánh dễ đọc
const normalize = (s: string) => s.replace(/\s/g, ' ')

describe('formatVND', () => {
  it('định dạng số nguyên theo kiểu Việt Nam', () => {
    expect(normalize(formatVND(15_000_000))).toBe('15.000.000 ₫')
  })

  it('nhận chuỗi số từ backend (BigDecimal)', () => {
    expect(normalize(formatVND('2500000'))).toBe('2.500.000 ₫')
  })

  it('hiển thị 0 đồng', () => {
    expect(normalize(formatVND(0))).toBe('0 ₫')
  })

  it('trả chuỗi rỗng khi không có giá trị hoặc không phải số', () => {
    expect(formatVND(null)).toBe('')
    expect(formatVND(undefined)).toBe('')
    expect(formatVND('abc')).toBe('')
  })
})

describe('formatDateTime', () => {
  it('đổi giờ UTC sang giờ Việt Nam', () => {
    expect(formatDateTime('2026-01-15T03:30:00Z')).toBe('15/01/2026 10:30')
  })
})

describe('formatCompactVND', () => {
  it('rút gọn theo triệu, tỷ với dấu phẩy thập phân kiểu Việt Nam', () => {
    expect(formatCompactVND(137_912_000)).toBe('137,9 tr')
    expect(formatCompactVND(1_250_000_000)).toBe('1,3 tỷ')
    expect(formatCompactVND(50_000_000)).toBe('50 tr')
    expect(formatCompactVND(0)).toBe('0')
  })
})

describe('formatDays', () => {
  it('một chữ số thập phân, dấu phẩy kiểu Việt Nam', () => {
    expect(formatDays(1.5)).toBe('1,5 ngày')
    expect(formatDays(6)).toBe('6 ngày')
  })
})
