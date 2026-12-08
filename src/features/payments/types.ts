// Khớp DTO bên backend (module payment)
import type { OrderStatus } from '@/features/orders'

// Phiếu đảo (VOID) không gửi lên và không trả về thành dòng riêng; hủy phiếu có API riêng
export const PAYMENT_TYPES = ['RECEIPT', 'REFUND'] as const
export type PaymentType = (typeof PAYMENT_TYPES)[number]

export const PAYMENT_METHODS = ['CASH', 'BANK_TRANSFER', 'CARD'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

// Backend tính từ số đã thu và trạng thái đơn
export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'REFUND_DUE'

export interface Payment {
  id: number
  type: PaymentType
  method: PaymentMethod
  amount: number
  paidAt: string
  reference: string | null
  note: string | null
  createdById: number
  createdByName: string | null
  createdAt: string
  // true: phiếu đã bị hủy, không còn tính vào số đã thu
  voided: boolean
  voidReason: string | null
  voidedAt: string | null
  voidedByName: string | null
}

export interface OrderPayments {
  orderId: number
  orderCode: string
  orderStatus: OrderStatus
  total: number
  // Đã thu trừ đã hoàn, không tính phiếu đã hủy
  paid: number
  // Còn phải thu; đơn đã hủy thì là 0
  remaining: number
  status: PaymentStatus
  // Theo thứ tự nhập
  payments: Payment[]
}

export interface PaymentRequest {
  type: PaymentType
  method: PaymentMethod
  amount: number
  // null: backend lấy thời điểm lưu
  paidAt: string | null
  reference: string | null
  note: string | null
}
