// Khớp DTO bên backend (module store)

export interface Store {
  id: number
  // Đã chuẩn hóa về chữ in hoa
  code: string
  name: string
  address: string | null
  phone: string | null
  openingHours: string | null
  // false: đã ngừng hoạt động, không gắn được cho kho, nhóm, đơn, dự án mới
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface StoreRequest {
  code: string
  name: string
  address: string | null
  phone: string | null
  openingHours: string | null
}

export interface StoreSearchParams {
  active?: boolean
  page: number
  size: number
}
