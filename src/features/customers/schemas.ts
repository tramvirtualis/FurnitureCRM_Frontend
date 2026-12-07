import { z } from 'zod'
import { CUSTOMER_SOURCES, CUSTOMER_STATUSES, type Customer, type CustomerRequest } from './types'

// Khớp CustomerRequest bên backend (độ dài tối đa từng trường)
export const customerFormSchema = z.object({
  fullName: z.string().trim().min(1, 'Vui lòng nhập họ tên').max(150, 'Tối đa 150 ký tự'),
  // Backend chuẩn hóa và kiểm tra lần cuối (số di động Việt Nam 10 số)
  phone: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số điện thoại')
    .max(20, 'Tối đa 20 ký tự')
    .regex(/^[+0-9 .()-]+$/, 'Số điện thoại chỉ gồm chữ số, dấu cách, dấu chấm, +'),
  email: z.union([z.literal(''), z.email('Email không hợp lệ').max(255, 'Tối đa 255 ký tự')]),
  address: z.string().trim().max(500, 'Tối đa 500 ký tự'),
  source: z.enum(CUSTOMER_SOURCES),
  status: z.enum(CUSTOMER_STATUSES),
  // Người phụ trách dạng chuỗi cho ô chọn; '' là chưa chia
  ownerId: z.string(),
})

export type CustomerFormValues = z.infer<typeof customerFormSchema>

export const emptyCustomerForm: CustomerFormValues = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  source: 'FACEBOOK',
  status: 'LEAD',
  ownerId: '',
}

export const toCustomerForm = (customer: Customer): CustomerFormValues => ({
  fullName: customer.fullName,
  phone: customer.phone,
  email: customer.email ?? '',
  address: customer.address ?? '',
  source: customer.source,
  status: customer.status,
  ownerId: customer.ownerId ? String(customer.ownerId) : '',
})

// SALE không có ô chọn người phụ trách: tạo mới gửi null (backend tự gán chính người đó),
// sửa thì gửi lại người phụ trách hiện tại (đã nạp sẵn vào form) để không vô tình bỏ chia khách
export const toCustomerRequest = (values: CustomerFormValues): CustomerRequest => ({
  fullName: values.fullName,
  phone: values.phone,
  email: values.email || null,
  address: values.address || null,
  source: values.source,
  status: values.status,
  ownerId: values.ownerId ? Number(values.ownerId) : null,
})
