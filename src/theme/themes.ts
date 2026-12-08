// Danh sách theme có trong styles/themes. Thêm theme: tạo file CSS, import ở index.css, thêm một dòng ở đây
export const THEMES = [
  {
    id: 'ridge',
    label: 'Ridge',
    description: 'Xanh núi, nền xám xanh',
    // Màu xem trước cho ô chọn theme: thương hiệu đậm, thương hiệu nhạt, nền
    swatches: ['#24507f', '#95d1c9', '#e8ecf1'],
  },
] as const

export type ThemeId = (typeof THEMES)[number]['id']

export const DEFAULT_THEME: ThemeId = 'ridge'

// system: theo cài đặt sáng/tối của máy
export const COLOR_MODES = ['light', 'dark', 'system'] as const
export type ColorMode = (typeof COLOR_MODES)[number]

// Chế độ tối đã có màu nhưng các màn hình chưa được rà lại, nên mặc định là sáng
export const DEFAULT_COLOR_MODE: ColorMode = 'light'

export const isThemeId = (value: unknown): value is ThemeId =>
  THEMES.some((theme) => theme.id === value)
