import type { Role } from '@/features/auth'
import type { StockMovementType } from './types'

export const MOVEMENT_TYPE_LABELS: Record<StockMovementType, string> = {
  RECEIPT: 'Nhập kho',
  ISSUE: 'Xuất kho',
  ADJUSTMENT: 'Kiểm kê',
  TRANSFER_OUT: 'Chuyển đi',
  TRANSFER_IN: 'Chuyển đến',
  REVERSAL: 'Phiếu đảo',
  SALE: 'Giao đơn',
}

// Khớp backend: chuyển kho nhầm thì chuyển ngược lại, phiếu đảo không đảo tiếp được,
// phiếu giao đơn xử lý qua đơn hàng
export const isReversible = (type: StockMovementType) =>
  type === 'RECEIPT' || type === 'ISSUE' || type === 'ADJUSTMENT'

// Khớp phân quyền bên backend: ai cũng xem tồn, chỉ ADMIN, MANAGER ghi phiếu kho và xem thẻ kho
export const canManageStock = (role: Role | undefined) => role === 'ADMIN' || role === 'MANAGER'

// Chỉ ADMIN thêm, sửa, ngừng dùng kho
export const canManageWarehouses = (role: Role | undefined) => role === 'ADMIN'

// Còn có thể bán từ mức này trở xuống thì nhắc "Sắp hết". Chưa có mức tồn tối thiểu riêng từng sản phẩm
export const LOW_STOCK_THRESHOLD = 3
