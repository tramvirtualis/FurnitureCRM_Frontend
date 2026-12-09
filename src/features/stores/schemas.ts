import { z } from 'zod'
import type { Store, StoreRequest } from './types'

// Khớp StoreRequest bên backend
export const storeFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã chi nhánh')
    .max(30, 'Tối đa 30 ký tự')
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'Mã chỉ gồm chữ không dấu, số và . _ -'),
  name: z.string().trim().min(1, 'Vui lòng nhập tên chi nhánh').max(150, 'Tối đa 150 ký tự'),
  address: z.string().trim().max(500, 'Tối đa 500 ký tự'),
  phone: z
    .string()
    .trim()
    .max(20, 'Tối đa 20 ký tự')
    .regex(/^(\+?[0-9][0-9 .-]*)?$/, 'Chỉ gồm số, khoảng trắng, dấu chấm và gạch ngang'),
  openingHours: z.string().trim().max(200, 'Tối đa 200 ký tự'),
})

export type StoreFormValues = z.infer<typeof storeFormSchema>

export const toStoreForm = (store?: Store): StoreFormValues => ({
  code: store?.code ?? '',
  name: store?.name ?? '',
  address: store?.address ?? '',
  phone: store?.phone ?? '',
  openingHours: store?.openingHours ?? '',
})

export const toStoreRequest = (values: StoreFormValues): StoreRequest => ({
  code: values.code,
  name: values.name,
  address: values.address || null,
  phone: values.phone || null,
  openingHours: values.openingHours || null,
})
