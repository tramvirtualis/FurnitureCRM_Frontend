import { apiClient } from '@/lib/apiClient'
import type { OrderPayments, PaymentRequest } from './types'

export async function getOrderPayments(orderId: number): Promise<OrderPayments> {
  const { data } = await apiClient.get<OrderPayments>(`/orders/${orderId}/payments`)
  return data
}

// Gửi lại cùng idempotencyKey (bấm lưu hai lần, mạng chập chờn) thì backend không tạo phiếu mới
export async function recordOrderPayment(
  orderId: number,
  body: PaymentRequest,
  idempotencyKey: string,
): Promise<OrderPayments> {
  const { data } = await apiClient.post<OrderPayments>(`/orders/${orderId}/payments`, body, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return data
}

export async function voidOrderPayment(
  orderId: number,
  paymentId: number,
  reason: string,
): Promise<OrderPayments> {
  const { data } = await apiClient.post<OrderPayments>(
    `/orders/${orderId}/payments/${paymentId}/void`,
    { reason },
  )
  return data
}
