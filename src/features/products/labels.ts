import type { Role } from '@/features/auth'
import { formatVND } from '@/lib/format'
import type { ProductCategory } from './types'

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  SOFA: 'Sofa',
  TABLE: 'Bàn',
  CHAIR: 'Ghế',
  BED: 'Giường',
  WARDROBE: 'Tủ quần áo',
  CABINET: 'Tủ bếp, tủ giày',
  SHELF: 'Kệ',
  DECOR: 'Trang trí',
  OTHER: 'Khác',
}

// Chỉ loại sản phẩm chưa có bộ thuộc tính mới gõ tên biến thể
export const VARIANT_NAME_PLACEHOLDER = 'Vuông 45cm'
export const VARIANT_NAME_HINT = 'Loại sản phẩm này chưa có bộ thuộc tính nên gõ tên tự do'

// Khớp phân quyền bên backend: ai cũng xem được, chỉ ADMIN, MANAGER được thêm, sửa, xóa
export const canEditProducts = (role: Role | undefined) => role === 'ADMIN' || role === 'MANAGER'

// Một giá nếu mọi biến thể cùng giá, không thì "thấp nhất – cao nhất"
export function formatPriceRange(min: number | null, max: number | null): string {
  if (min === null || max === null) return ''
  return min === max ? formatVND(min) : `${formatVND(min)} – ${formatVND(max)}`
}
