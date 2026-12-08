import type { Role } from '@/features/auth'
import type { PaymentMethod, PaymentStatus, PaymentType } from './types'

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  RECEIPT: 'Thu',
  REFUND: 'Hoàn',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Tiền mặt',
  BANK_TRANSFER: 'Chuyển khoản',
  CARD: 'Quẹt thẻ',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: 'Chưa thu',
  PARTIALLY_PAID: 'Đã thu một phần',
  PAID: 'Đã thu đủ',
  REFUND_DUE: 'Cần hoàn tiền',
}

// Khớp phân quyền bên backend: chỉ quản lý hủy phiếu ghi sai
export const canVoidPayment = (role: Role | undefined) => role === 'ADMIN' || role === 'MANAGER'
