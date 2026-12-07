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

// Thuộc tính của biến thể chưa tách riêng mà ghi trong tên, theo một quy ước cố định
// để sau này chuyển sang danh mục thuộc tính thì tách tự động được
export const VARIANT_NAME_PLACEHOLDER = 'Xám, 2m4'
export const VARIANT_NAME_HINT = 'Ghi theo thứ tự Màu, Kích thước, cách nhau bằng dấu phẩy'

// Khớp phân quyền bên backend: ai cũng xem được, chỉ ADMIN, MANAGER được thêm, sửa, xóa
export const canEditProducts = (role: Role | undefined) => role === 'ADMIN' || role === 'MANAGER'

// Một giá nếu mọi biến thể cùng giá, không thì "thấp nhất – cao nhất"
export function formatPriceRange(min: number | null, max: number | null): string {
  if (min === null || max === null) return ''
  return min === max ? formatVND(min) : `${formatVND(min)} – ${formatVND(max)}`
}
