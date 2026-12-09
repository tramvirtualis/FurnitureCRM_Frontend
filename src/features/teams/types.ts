// Khớp DTO bên backend (TeamResponse, TeamRequest)

export interface Team {
  id: number
  name: string
  // null: nhóm chưa có trưởng nhóm
  managerId: number | null
  managerName: string | null
  storeId: number
  storeName: string | null
  memberCount: number
  createdAt: string
}

export interface TeamRequest {
  name: string
  managerId: number | null
  storeId: number
}

export interface TeamSearchParams {
  page: number
  size: number
}
