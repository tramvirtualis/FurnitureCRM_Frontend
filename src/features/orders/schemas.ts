import { z } from 'zod'
import { parsePrice } from '@/features/products/schemas'
import type { Order, OrderRequest } from './types'

// Ô tiền cho gõ "500.000"; để trống là 0
const moneyField = z
  .string()
  .trim()
  .regex(/^[\d.,\s]*$/, 'Chỉ gồm chữ số')
  .refine((value) => value.replace(/\D/g, '').length <= 15, 'Số tiền quá lớn')

// Id giữ dạng chuỗi cho ô chọn; '' là chưa chọn
const lineSchema = z.object({
  variantId: z.string().min(1, 'Vui lòng chọn sản phẩm'),
  // Hiện lại tên biến thể đã chọn khi sửa đơn; không gửi lên backend
  variantLabel: z.string(),
  warehouseId: z.string().min(1, 'Vui lòng chọn kho'),
  quantity: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Số lượng là số nguyên dương')
    .refine((value) => Number(value) >= 1 && Number(value) <= 10_000, 'Từ 1 đến 10.000'),
  discount: moneyField,
})

// Khớp OrderRequest bên backend; một biến thể ở một kho chỉ được một dòng
export const orderFormSchema = z
  .object({
    customerId: z.string().min(1, 'Vui lòng chọn khách hàng'),
    customerLabel: z.string(),
    // '' là theo chi nhánh của nhóm sale phụ trách
    storeId: z.string(),
    discount: moneyField,
    note: z.string().trim().max(1000, 'Tối đa 1000 ký tự'),
    lines: z.array(lineSchema).min(1, 'Cần ít nhất một dòng hàng').max(100),
  })
  .superRefine(({ lines }, ctx) => {
    const seen = new Set<string>()
    lines.forEach((line, index) => {
      const key = `${line.variantId}:${line.warehouseId}`
      if (line.variantId && line.warehouseId && seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['lines', index, 'warehouseId'],
          message: 'Biến thể này ở kho này đã có ở dòng trên; hãy gộp số lượng',
        })
      }
      seen.add(key)
    })
  })

export type OrderFormValues = z.infer<typeof orderFormSchema>
export type OrderLineFormValues = OrderFormValues['lines'][number]

export const emptyLine: OrderLineFormValues = {
  variantId: '',
  variantLabel: '',
  warehouseId: '',
  quantity: '1',
  discount: '',
}

export const emptyOrderForm = (customer?: { id: number; label: string }): OrderFormValues => ({
  customerId: customer ? String(customer.id) : '',
  customerLabel: customer?.label ?? '',
  storeId: '',
  discount: '',
  note: '',
  lines: [emptyLine],
})

export const toOrderForm = (order: Order): OrderFormValues => ({
  customerId: String(order.customerId),
  customerLabel: order.customerName ?? `Khách #${order.customerId}`,
  storeId: String(order.storeId),
  discount: order.discount ? String(order.discount) : '',
  note: order.note ?? '',
  lines: order.lines.map((line) => ({
    variantId: String(line.variantId),
    variantLabel: `${line.productName} · ${line.sku} · ${line.variantName}`,
    warehouseId: String(line.warehouseId),
    quantity: String(line.quantity),
    discount: line.discount ? String(line.discount) : '',
  })),
})

export const toOrderRequest = (values: OrderFormValues): OrderRequest => ({
  customerId: Number(values.customerId),
  storeId: values.storeId ? Number(values.storeId) : null,
  discount: parsePrice(values.discount) ?? 0,
  note: values.note || null,
  lines: values.lines.map((line) => ({
    variantId: Number(line.variantId),
    warehouseId: Number(line.warehouseId),
    quantity: Number(line.quantity),
    discount: parsePrice(line.discount) ?? 0,
  })),
})
