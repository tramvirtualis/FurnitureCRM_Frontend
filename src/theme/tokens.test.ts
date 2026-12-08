// Component chỉ dùng màu theo ý nghĩa (bg-primary, text-heading...) để đổi theme không phải sửa code.
// Test này đọc mã nguồn và báo chỗ nào dùng màu cứng
const sources = import.meta.glob<string>('/src/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const TAILWIND_PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|shadow|divide|accent|caret|decoration)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/
const BASE_SCALE = /var\(--(?:brand|neutral)-\d+\)/
const HEX = /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b/

const violations = (pattern: RegExp) =>
  Object.entries(sources)
    .filter(([path]) => !path.endsWith('.test.tsx'))
    .filter(([, code]) => pattern.test(code))
    .map(([path]) => path)

describe('màu trong component', () => {
  it('không dùng bảng màu mặc định của Tailwind', () => {
    expect(violations(TAILWIND_PALETTE)).toEqual([])
  })

  it('không gọi thẳng dải màu gốc của theme', () => {
    expect(violations(BASE_SCALE)).toEqual([])
  })

  it('không ghi mã màu hex', () => {
    expect(violations(HEX)).toEqual([])
  })
})
