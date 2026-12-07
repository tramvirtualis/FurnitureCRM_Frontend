import { getCurrentUser } from '@/features/auth/api'
import type { CurrentUser, Role } from '@/features/auth'
import type { Customer } from '@/features/customers'
import type { Product, ProductSummary, ProductVariant } from '@/features/products'
import { useAuthStore } from '@/stores/authStore'
import type { Page } from '@/types/api'

// Dữ liệu mẫu cho test; file test phải tự vi.mock('@/features/auth/api')

export function aUser(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return {
    id: 1,
    email: 'user@mocan.vn',
    fullName: 'Người dùng',
    role: 'SALE',
    teamId: null,
    teamName: null,
    active: true,
    createdAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

export function signInAs(role: Role, id = 1) {
  useAuthStore.getState().setTokens('access', 'refresh')
  vi.mocked(getCurrentUser).mockResolvedValue(
    aUser({ id, role, email: `${role.toLowerCase()}@mocan.vn`, fullName: `Người dùng ${role}` }),
  )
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

export function aVariant(overrides: Partial<ProductVariant> = {}): ProductVariant {
  return {
    id: 11,
    sku: 'SF-ELBA-XAM',
    name: 'Xám, dài 2m4',
    price: 12500000,
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

export function aProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: 'Sofa góc Elba',
    category: 'SOFA',
    description: 'Khung gỗ sồi, đệm mút D40',
    variants: [
      aVariant(),
      aVariant({ id: 12, sku: 'SF-ELBA-KEM', name: 'Kem, dài 2m4', price: 11000000 }),
    ],
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-02T03:00:00Z',
    ...overrides,
  }
}

export function aProductSummary(overrides: Partial<ProductSummary> = {}): ProductSummary {
  return {
    id: 1,
    name: 'Sofa góc Elba',
    category: 'SOFA',
    variantCount: 2,
    minPrice: 11000000,
    maxPrice: 12500000,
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
