// Vai trò khớp CHECK constraint của bảng users bên backend
export type Role = 'ADMIN' | 'MANAGER' | 'SALE' | 'DESIGNER'

export interface AuthUser {
  id: number
  email: string
  fullName: string
  role: Role
}
