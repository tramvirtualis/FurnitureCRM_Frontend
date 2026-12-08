import dayjs from 'dayjs'
import { z } from 'zod'
import { parsePrice } from '@/features/products/schemas'
import { APP_TIMEZONE } from '@/lib/format'
import { PAYMENT_METHODS, type PaymentRequest, type PaymentType } from './types'

// Ô datetime-local cho giờ Việt Nam, ví dụ "2026-12-08T10:30"
const toInstant = (local: string) => dayjs.tz(local, APP_TIMEZONE)

// Khớp PaymentRequest bên backend; loại phiếu do nút mở hộp thoại quyết định
export const paymentFormSchema = z.object({
  method: z.enum(PAYMENT_METHODS),
  // Cho gõ "10.000.000"
  amount: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số tiền')
    .regex(/^[\d.,\s]*$/, 'Chỉ gồm chữ số')
    .refine((value) => value.replace(/\D/g, '').length <= 15, 'Số tiền quá lớn')
    .refine((value) => (parsePrice(value) ?? 0) > 0, 'Số tiền phải lớn hơn 0'),
  // Để trống là lúc lưu
  paidAt: z
    .string()
    .refine(
      (value) => !value || !toInstant(value).isAfter(dayjs()),
      'Ngày thu không được ở tương lai',
    ),
  reference: z.string().trim().max(100, 'Tối đa 100 ký tự'),
  note: z.string().trim().max(500, 'Tối đa 500 ký tự'),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>

export const emptyPaymentForm: PaymentFormValues = {
  method: 'CASH',
  amount: '',
  paidAt: '',
  reference: '',
  note: '',
}

export const toPaymentRequest = (type: PaymentType, values: PaymentFormValues): PaymentRequest => ({
  type,
  method: values.method,
  amount: parsePrice(values.amount) ?? 0,
  paidAt: values.paidAt ? toInstant(values.paidAt).toISOString() : null,
  reference: values.reference || null,
  note: values.note || null,
})
