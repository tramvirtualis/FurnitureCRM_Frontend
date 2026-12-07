// Khớp DTO bên backend (TeamResponse, TeamRequest)

export interface Team {
  id: number
  name: string
  // null: nhóm chưa có trưởng nhóm
  managerId: number | null
  managerName: string | null
  memberCount: number
  createdAt: string
}

export interface TeamRequest {
  name: string
  managerId: number | null
}

export interface TeamSearchParams {
  page: number
  size: number
}
