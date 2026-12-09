import { z } from 'zod'
import { parsePrice } from '@/features/products/schemas'
import { PROJECT_TYPES, type Project, type ProjectRequest } from './types'

// Khớp ProjectRequest bên backend; id giữ dạng chuỗi cho ô chọn, '' là chưa chọn
export const projectFormSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên dự án').max(200, 'Tối đa 200 ký tự'),
  type: z.enum(PROJECT_TYPES),
  customerId: z.string().min(1, 'Vui lòng chọn khách hàng'),
  // Hiện lại tên khách đã chọn; không gửi lên backend
  customerLabel: z.string(),
  // '' là theo chi nhánh của nhóm sale phụ trách
  storeId: z.string(),
  designerId: z.string(),
  address: z.string().trim().max(500, 'Tối đa 500 ký tự'),
  // Cho gõ "450.000.000"; để trống là chưa có
  budget: z
    .string()
    .trim()
    .regex(/^[\d.,\s]*$/, 'Chỉ gồm chữ số')
    .refine((value) => value.replace(/\D/g, '').length <= 15, 'Số tiền quá lớn'),
  // Ô date: "2027-03-15"
  expectedHandoverDate: z.string(),
  description: z.string().trim().max(2000, 'Tối đa 2000 ký tự'),
})

export type ProjectFormValues = z.infer<typeof projectFormSchema>

export const emptyProjectForm = (customer?: { id: number; label: string }): ProjectFormValues => ({
  name: '',
  type: 'DESIGN_AND_BUILD',
  customerId: customer ? String(customer.id) : '',
  customerLabel: customer?.label ?? '',
  storeId: '',
  designerId: '',
  address: '',
  budget: '',
  expectedHandoverDate: '',
  description: '',
})

export const toProjectForm = (project: Project): ProjectFormValues => ({
  name: project.name,
  type: project.type,
  customerId: String(project.customerId),
  customerLabel: project.customerName ?? `Khách #${project.customerId}`,
  storeId: String(project.storeId),
  designerId: project.designerId ? String(project.designerId) : '',
  address: project.address ?? '',
  budget: project.budget === null ? '' : String(project.budget),
  expectedHandoverDate: project.expectedHandoverDate ?? '',
  description: project.description ?? '',
})

export const toProjectRequest = (values: ProjectFormValues): ProjectRequest => ({
  name: values.name,
  type: values.type,
  customerId: Number(values.customerId),
  storeId: values.storeId ? Number(values.storeId) : null,
  designerId: values.designerId ? Number(values.designerId) : null,
  address: values.address || null,
  budget: parsePrice(values.budget),
  expectedHandoverDate: values.expectedHandoverDate || null,
  description: values.description || null,
})
