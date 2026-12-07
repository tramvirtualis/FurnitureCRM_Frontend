import type { Role } from './types'

export const ROLES = ['ADMIN', 'MANAGER', 'SALE', 'DESIGNER'] as const satisfies readonly Role[]

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Quản trị viên',
  MANAGER: 'Trưởng phòng',
  SALE: 'Kinh doanh',
  DESIGNER: 'Thiết kế',
}
