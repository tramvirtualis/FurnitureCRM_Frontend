// Khớp DTO bên backend (module customer)

export const CUSTOMER_SOURCES = [
  'FACEBOOK',
  'TIKTOK',
  'WEBSITE',
  'REFERRAL',
  'SHOWROOM',
  'OTHER',
] as const
export type CustomerSource = (typeof CUSTOMER_SOURCES)[number]

export const CUSTOMER_STATUSES = ['LEAD', 'CUSTOMER', 'INACTIVE'] as const
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number]

export interface Customer {
  id: number
  fullName: string
  // Đã chuẩn hóa dạng 0xxxxxxxxx
  phone: string
  email: string | null
  address: string | null
  source: CustomerSource
  status: CustomerStatus
  // null: chưa chia cho sale nào
  ownerId: number | null
  ownerName: string | null
  createdAt: string
  updatedAt: string
}

export interface CustomerRequest {
  fullName: string
  phone: string
  email: string | null
  address: string | null
  source: CustomerSource
  status: CustomerStatus
  ownerId: number | null
}

// Query string của GET /customers; page bắt đầu từ 0
export interface CustomerSearchParams {
  q?: string
  source?: CustomerSource
  status?: CustomerStatus
  page: number
  size: number
}
