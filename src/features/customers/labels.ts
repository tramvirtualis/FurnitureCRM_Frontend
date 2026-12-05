import type { Role } from '@/features/auth'
import type { CustomerSource, CustomerStatus } from './types'

export const SOURCE_LABELS: Record<CustomerSource, string> = {
  FACEBOOK: 'Facebook',
  TIKTOK: 'TikTok',
  WEBSITE: 'Website',
  REFERRAL: 'Giới thiệu',
  SHOWROOM: 'Showroom',
  OTHER: 'Khác',
}

export const STATUS_LABELS: Record<CustomerStatus, string> = {
  LEAD: 'Tiềm năng',
  CUSTOMER: 'Đã mua',
  INACTIVE: 'Ngừng chăm sóc',
}

// Khớp phân quyền bên backend: chỉ ADMIN, MANAGER được xóa khách
export const canDeleteCustomer = (role: Role | undefined) => role === 'ADMIN' || role === 'MANAGER'
