import { z } from 'zod'
import type {
  StockAdjustmentRequest,
  StockMovementRequest,
  StockTransferRequest,
  Warehouse,
  WarehouseRequest,
} from './types'

// Khớp WarehouseRequest bên backend
export const warehouseFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã kho')
    .max(30, 'Tối đa 30 ký tự')
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'Mã kho chỉ gồm chữ không dấu, số và . _ -'),
  name: z.string().trim().min(1, 'Vui lòng nhập tên kho').max(150, 'Tối đa 150 ký tự'),
  address: z.string().trim().max(500, 'Tối đa 500 ký tự'),
  // '' là kho tổng
  storeId: z.string(),
})

export type WarehouseFormValues = z.infer<typeof warehouseFormSchema>

export const toWarehouseForm = (warehouse?: Warehouse): WarehouseFormValues => ({
  code: warehouse?.code ?? '',
  name: warehouse?.name ?? '',
  address: warehouse?.address ?? '',
  storeId: warehouse?.storeId ? String(warehouse.storeId) : '',
})

export const toWarehouseRequest = (values: WarehouseFormValues): WarehouseRequest => ({
  code: values.code,
  name: values.name,
  address: values.address || null,
  storeId: values.storeId ? Number(values.storeId) : null,
})

// Bốn loại phiếu dùng chung một form; trường nào bắt buộc tùy loại
export const STOCK_ACTIONS = ['receipt', 'issue', 'adjustment', 'transfer'] as const
export type StockAction = (typeof STOCK_ACTIONS)[number]

// Id giữ dạng chuỗi cho ô chọn; '' là chưa chọn
export const stockFormSchema = z
  .object({
    action: z.enum(STOCK_ACTIONS),
    warehouseId: z.string().min(1, 'Vui lòng chọn kho'),
    toWarehouseId: z.string(),
    variantId: z.string().min(1, 'Vui lòng chọn sản phẩm và biến thể'),
    quantity: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập số lượng')
      .regex(/^\d+$/, 'Số lượng là số nguyên không âm')
      .refine((value) => Number(value) <= 1_000_000, 'Tối đa 1.000.000'),
    note: z.string().trim().max(500, 'Tối đa 500 ký tự'),
  })
  .superRefine((values, ctx) => {
    // Kiểm kê cho nhập 0 (đếm thấy hết hàng); các phiếu khác phải lớn hơn 0
    if (values.action !== 'adjustment' && Number(values.quantity) === 0) {
      ctx.addIssue({ code: 'custom', path: ['quantity'], message: 'Số lượng phải lớn hơn 0' })
    }
    if ((values.action === 'issue' || values.action === 'adjustment') && !values.note) {
      ctx.addIssue({ code: 'custom', path: ['note'], message: 'Vui lòng ghi lý do' })
    }
    if (values.action === 'transfer') {
      if (!values.toWarehouseId) {
        ctx.addIssue({ code: 'custom', path: ['toWarehouseId'], message: 'Vui lòng chọn kho đến' })
      } else if (values.toWarehouseId === values.warehouseId) {
        ctx.addIssue({
          code: 'custom',
          path: ['toWarehouseId'],
          message: 'Kho đến phải khác kho đi',
        })
      }
    }
  })

export type StockFormValues = z.infer<typeof stockFormSchema>

export const toMovementRequest = (values: StockFormValues): StockMovementRequest => ({
  warehouseId: Number(values.warehouseId),
  variantId: Number(values.variantId),
  quantity: Number(values.quantity),
  note: values.note || null,
})

export const toAdjustmentRequest = (values: StockFormValues): StockAdjustmentRequest => ({
  warehouseId: Number(values.warehouseId),
  variantId: Number(values.variantId),
  countedQuantity: Number(values.quantity),
  note: values.note,
})

export const toTransferRequest = (values: StockFormValues): StockTransferRequest => ({
  fromWarehouseId: Number(values.warehouseId),
  toWarehouseId: Number(values.toWarehouseId),
  variantId: Number(values.variantId),
  quantity: Number(values.quantity),
  note: values.note || null,
})
