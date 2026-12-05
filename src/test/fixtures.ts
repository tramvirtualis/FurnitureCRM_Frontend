import { getCurrentUser } from '@/features/auth/api'
import type { Role } from '@/features/auth'
import type { Customer } from '@/features/customers'
import { useAuthStore } from '@/stores/authStore'
import type { Page } from '@/types/api'

// Dữ liệu mẫu cho test; file test phải tự vi.mock('@/features/auth/api')

export function signInAs(role: Role, id = 1) {
  useAuthStore.getState().setTokens('access', 'refresh')
  vi.mocked(getCurrentUser).mockResolvedValue({
    id,
    email: `${role.toLowerCase()}@mocan.vn`,
    fullName: `Người dùng ${role}`,
    role,
    teamId: null,
    active: true,
  })
}

export function aCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    id: 1,
    fullName: 'Nguyễn Thị Lan',
    phone: '0912345678',
    email: 'lan@gmail.com',
    address: '12 Nguyễn Huệ, Quận 1',
    source: 'FACEBOOK',
    status: 'LEAD',
    ownerId: 3,
    ownerName: 'Sale A1',
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-02T03:00:00Z',
    ...overrides,
  }
}

export function pageOf<T>(content: T[], overrides: Partial<Page<T>> = {}): Page<T> {
  return {
    content,
    number: 0,
    size: 20,
    totalElements: content.length,
    totalPages: content.length > 0 ? 1 : 0,
    ...overrides,
  }
}
