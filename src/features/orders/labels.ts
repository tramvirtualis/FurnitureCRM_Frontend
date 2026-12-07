import type { Role } from '@/features/auth'
import type { OrderStatus } from './types'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  DRAFT: 'Nháp',
  CONFIRMED: 'Đã xác nhận',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã hủy',
}

// Khớp phân quyền bên backend: nhân viên thiết kế không làm đơn bán lẻ
export const ORDER_ROLES = ['ADMIN', 'MANAGER', 'SALE'] as const satisfies readonly Role[]
