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

export interface CurrentUser {
  id: number
  email: string
  fullName: string
  role: Role
  teamId: number | null
  active: boolean
}
