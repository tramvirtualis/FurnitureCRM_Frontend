import type { CurrentUser, Role } from '@/features/auth'

// Cùng dạng với người đang đăng nhập (UserResponse bên backend)
export type User = CurrentUser

export interface CreateUserRequest {
  email: string
  fullName: string
  role: Role
  teamId: number | null
  password: string
}

export interface UpdateUserRequest {
  email: string
  fullName: string
  role: Role
  teamId: number | null
}

// Query string của GET /users; page bắt đầu từ 0
export interface UserSearchParams {
  q?: string
  role?: Role
  teamId?: number
  active?: boolean
  page: number
  size: number
}
