// Khớp DTO bên backend (module auth)

// Khớp CHECK constraint của bảng users
export type Role = 'ADMIN' | 'MANAGER' | 'SALE' | 'DESIGNER'

export interface LoginRequest {
  email: string
  password: string
}

export interface TokenResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  refreshToken: string
  refreshExpiresIn: number
}

// Khớp UserResponse bên backend; dùng cho cả người đang đăng nhập và danh sách nhân viên
export interface CurrentUser {
  id: number
  email: string
  fullName: string
  role: Role
  teamId: number | null
  teamName: string | null
  active: boolean
  createdAt: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}
