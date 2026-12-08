import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getOrderPayments, recordOrderPayment, voidOrderPayment } from './api'
import type { OrderPayments, PaymentRequest } from './types'

export const paymentKeys = {
  all: ['payments'] as const,
  order: (orderId: number) => [...paymentKeys.all, 'order', orderId] as const,
}

export function useOrderPayments(orderId: number, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.order(orderId),
    queryFn: () => getOrderPayments(orderId),
    enabled,
  })
}

// Mọi thao tác đều trả về tình hình thu tiền mới nên ghi thẳng vào cache
function useOnPaymentsSaved() {
  const queryClient = useQueryClient()
  return (payments: OrderPayments) =>
    queryClient.setQueryData(paymentKeys.order(payments.orderId), payments)
}

export function useRecordPayment(orderId: number) {
  const onSaved = useOnPaymentsSaved()
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: { body: PaymentRequest; idempotencyKey: string }) =>
      recordOrderPayment(orderId, body, idempotencyKey),
    onSuccess: onSaved,
  })
}

export function useVoidPayment(orderId: number) {
  const onSaved = useOnPaymentsSaved()
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: number; reason: string }) =>
      voidOrderPayment(orderId, paymentId, reason),
    onSuccess: onSaved,
  })
}
