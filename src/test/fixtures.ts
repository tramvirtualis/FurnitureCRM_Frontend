import { getCurrentUser } from '@/features/auth/api'
import type { CurrentUser, Role } from '@/features/auth'
import type { Customer } from '@/features/customers'
import type { DashboardSummary } from '@/features/dashboard'
import type { InventoryItem, StockMovement, Warehouse } from '@/features/inventory'
import type { Order, OrderSummary } from '@/features/orders'
import type { OrderPayments, Payment } from '@/features/payments'
import type { Project, ProjectSummary } from '@/features/projects'
import type { Store } from '@/features/stores'
import { PIPELINES, type ProjectBoard } from '@/features/projects/types'
import {
  PRODUCT_CATEGORIES,
  type CategoryAttributes,
  type Product,
  type ProductAttribute,
  type ProductSummary,
  type ProductVariant,
} from '@/features/products'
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

// Màu (id 1): Xám 101, Kem 102, Be 103 (ngừng dùng); Kích thước (id 2): 2m4 201, 2m8 202;
// Chất liệu bọc (id 3): Vải bố 301
const COLOR = { attributeId: 1, attributeName: 'Màu' }
const SIZE = { attributeId: 2, attributeName: 'Kích thước' }

export function aVariant(overrides: Partial<ProductVariant> = {}): ProductVariant {
  return {
    id: 11,
    sku: 'SF-ELBA-XAM',
    name: 'Xám, 2m4',
    price: 12500000,
    options: [
      { ...COLOR, valueId: 101, value: 'Xám' },
      { ...SIZE, valueId: 201, value: '2m4' },
    ],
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
    imageUrl: null,
    description: 'Khung gỗ sồi, đệm mút D40',
    widthCm: 240,
    depthCm: 160,
    heightCm: 85,
    material: 'Khung gỗ dầu',
    warrantyMonths: 24,
    variants: [
      aVariant(),
      aVariant({
        id: 12,
        sku: 'SF-ELBA-KEM',
        name: 'Kem, 2m4',
        price: 11000000,
        options: [
          { ...COLOR, valueId: 102, value: 'Kem' },
          { ...SIZE, valueId: 201, value: '2m4' },
        ],
      }),
    ],
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-02T03:00:00Z',
    ...overrides,
  }
}

export function anAttribute(overrides: Partial<ProductAttribute> = {}): ProductAttribute {
  return {
    id: 1,
    name: 'Màu',
    values: [
      { id: 101, value: 'Xám', active: true },
      { id: 102, value: 'Kem', active: true },
      { id: 103, value: 'Be', active: false },
    ],
    categories: ['SOFA'],
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

// Sofa: Màu, Kích thước bắt buộc, Chất liệu bọc không bắt buộc; các loại khác chưa có bộ
export function categorySets(): CategoryAttributes[] {
  const color = anAttribute()
  return PRODUCT_CATEGORIES.map((category) => ({
    category,
    attributes:
      category === 'SOFA'
        ? [
            { attributeId: 1, name: 'Màu', required: true, values: color.values },
            {
              attributeId: 2,
              name: 'Kích thước',
              required: true,
              values: [
                { id: 201, value: '2m4', active: true },
                { id: 202, value: '2m8', active: true },
              ],
            },
            {
              attributeId: 3,
              name: 'Chất liệu bọc',
              required: false,
              values: [{ id: 301, value: 'Vải bố', active: true }],
            },
          ]
        : [],
  }))
}

export function aProductSummary(overrides: Partial<ProductSummary> = {}): ProductSummary {
  return {
    id: 1,
    name: 'Sofa góc Elba',
    category: 'SOFA',
    imageUrl: null,
    variantCount: 2,
    minPrice: 11000000,
    maxPrice: 12500000,
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-02T03:00:00Z',
    ...overrides,
  }
}

export function aWarehouse(overrides: Partial<Warehouse> = {}): Warehouse {
  return {
    id: 1,
    code: 'Q1',
    name: 'Showroom Quận 1',
    address: '12 Nguyễn Huệ, Quận 1',
    storeId: 1,
    storeName: 'Chi nhánh Hồ Chí Minh',
    active: true,
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

export function anInventoryItem(overrides: Partial<InventoryItem> = {}): InventoryItem {
  return {
    warehouseId: 1,
    warehouseName: 'Showroom Quận 1',
    variantId: 11,
    productId: 1,
    productName: 'Sofa góc Elba',
    sku: 'SF-ELBA-XAM',
    variantName: 'Xám, 2m4',
    onHand: 7,
    reserved: 2,
    available: 5,
    updatedAt: '2026-12-02T03:00:00Z',
    ...overrides,
  }
}

export function aMovement(overrides: Partial<StockMovement> = {}): StockMovement {
  return {
    id: 101,
    type: 'RECEIPT',
    warehouseId: 1,
    warehouseName: 'Showroom Quận 1',
    variantId: 11,
    productName: 'Sofa góc Elba',
    sku: 'SF-ELBA-XAM',
    variantName: 'Xám, 2m4',
    quantity: 10,
    onHandAfter: 10,
    note: 'Nhập lô tháng 12',
    reversalOfId: null,
    createdById: 2,
    createdByName: 'Trưởng kho',
    createdAt: '2026-12-02T03:00:00Z',
    ...overrides,
  }
}

export function anOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 1,
    code: 'DH000001',
    customerId: 5,
    customerName: 'Nguyễn Thị Lan',
    ownerId: 3,
    ownerName: 'Sale A1',
    storeId: 1,
    storeName: 'Chi nhánh Hồ Chí Minh',
    status: 'DRAFT',
    subtotal: 27700000,
    discount: 200000,
    total: 27500000,
    note: 'Giao giờ hành chính',
    cancelReason: null,
    lines: [
      {
        id: 1,
        variantId: 11,
        warehouseId: 1,
        warehouseName: 'Showroom Quận 1',
        sku: 'SF-ELBA-XAM',
        productName: 'Sofa góc Elba',
        variantName: 'Xám, 2m4',
        unitPrice: 12500000,
        quantity: 2,
        discount: 500000,
        lineTotal: 24500000,
      },
      {
        id: 2,
        variantId: 21,
        warehouseId: 2,
        warehouseName: 'Kho tổng',
        sku: 'BT-AKI',
        productName: 'Bàn trà Aki',
        variantName: 'Gỗ sồi, 80cm',
        unitPrice: 3200000,
        quantity: 1,
        discount: 0,
        lineTotal: 3200000,
      },
    ],
    createdById: 3,
    createdByName: 'Sale A1',
    confirmedAt: null,
    deliveredAt: null,
    cancelledAt: null,
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

export function anOrderSummary(overrides: Partial<OrderSummary> = {}): OrderSummary {
  return {
    id: 1,
    code: 'DH000001',
    customerId: 5,
    customerName: 'Nguyễn Thị Lan',
    ownerId: 3,
    ownerName: 'Sale A1',
    storeId: 1,
    storeName: 'Chi nhánh Hồ Chí Minh',
    status: 'CONFIRMED',
    total: 27500000,
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

export function aPayment(overrides: Partial<Payment> = {}): Payment {
  return {
    id: 1,
    type: 'RECEIPT',
    method: 'BANK_TRANSFER',
    amount: 10000000,
    paidAt: '2026-12-02T03:00:00Z',
    reference: 'FT2612020001',
    note: 'Cọc',
    createdById: 3,
    createdByName: 'Sale A1',
    createdAt: '2026-12-02T03:05:00Z',
    voided: false,
    voidReason: null,
    voidedAt: null,
    voidedByName: null,
    ...overrides,
  }
}

// Mặc định: đơn đã xác nhận, đã cọc 10 triệu trên tổng 27,5 triệu
export function anOrderPayments(overrides: Partial<OrderPayments> = {}): OrderPayments {
  return {
    orderId: 1,
    orderCode: 'DH000001',
    orderStatus: 'CONFIRMED',
    total: 27500000,
    paid: 10000000,
    remaining: 17500000,
    status: 'PARTIALLY_PAID',
    payments: [aPayment()],
    ...overrides,
  }
}

// Số liệu tổng quan mẫu: tháng này đã thu 99 triệu, bằng 75% cả tháng trước (132 triệu)
export function aDashboardSummary(overrides: Partial<DashboardSummary> = {}): DashboardSummary {
  return {
    revenue: {
      months: [
        { month: '2026-07', amount: 0 },
        { month: '2026-08', amount: 92_775_000 },
        { month: '2026-09', amount: 104_810_000 },
        { month: '2026-10', amount: 182_137_000 },
        { month: '2026-11', amount: 132_000_000 },
        { month: '2026-12', amount: 99_000_000 },
      ],
      thisMonth: 99_000_000,
      lastMonth: 132_000_000,
    },
    revenueByMethod: [
      { method: 'CASH', amount: 210_000_000 },
      { method: 'BANK_TRANSFER', amount: 300_722_000 },
      { method: 'CARD', amount: 0 },
    ],
    revenueByStore: [
      { storeId: 1, storeName: 'Chi nhánh Hồ Chí Minh', amount: 380_722_000 },
      { storeId: 2, storeName: 'Chi nhánh Hà Nội', amount: 130_000_000 },
    ],
    receivables: { amount: 41_885_000, orderCount: 7 },
    ordersAwaitingDelivery: 5,
    refundsDue: { amount: 10_000_000, orderCount: 1 },
    newCustomers: { thisMonth: 9, lastMonth: 6 },
    customersBySource: [
      { source: 'FACEBOOK', count: 8 },
      { source: 'TIKTOK', count: 4 },
      { source: 'WEBSITE', count: 6 },
      { source: 'REFERRAL', count: 4 },
      { source: 'SHOWROOM', count: 7 },
      { source: 'OTHER', count: 1 },
    ],
    customerFunnel: {
      total: 25,
      leads: 11,
      customers: 12,
      inactive: 2,
      convertedThisMonth: 3,
      convertedLastMonth: 2,
      avgDaysToConvert: 12.5,
    },
    orderCycle: {
      avgDaysToConfirm: 0.6,
      confirmedCount: 27,
      avgDaysToDeliver: 6.1,
      deliveredCount: 22,
    },
    collection: { billed: 489_000_000, collected: 450_000_000, orderCount: 22 },
    lowStock: {
      threshold: 3,
      count: 6,
      items: [
        {
          variantId: 9,
          sku: 'GH-MIA-DEN',
          productId: 4,
          productName: 'Ghế ăn Mia',
          variantName: 'Đen',
          warehouseId: 3,
          warehouseName: 'Showroom Hà Nội',
          available: 0,
        },
        {
          variantId: 2,
          sku: 'SF-ELBA-XAM-28',
          productId: 1,
          productName: 'Sofa góc Elba',
          variantName: 'Xám, 2m8',
          warehouseId: 3,
          warehouseName: 'Showroom Hà Nội',
          available: 2,
        },
      ],
    },
    onboarding: { hasProducts: true, hasStock: true, hasOrders: true },
    ...overrides,
  }
}

export function aProjectSummary(overrides: Partial<ProjectSummary> = {}): ProjectSummary {
  return {
    id: 1,
    code: 'DA000001',
    name: 'Căn hộ Vinhomes 3PN',
    customerId: 5,
    customerName: 'Nguyễn Thị Lan',
    ownerId: 3,
    ownerName: 'Sale A1',
    storeId: 1,
    storeName: 'Chi nhánh Hồ Chí Minh',
    designerId: 7,
    designerName: 'Đỗ Ngọc Khánh',
    type: 'DESIGN_AND_BUILD',
    stage: 'SURVEY',
    stageEnteredAt: '2026-12-01T03:00:00Z',
    budget: 450_000_000,
    expectedHandoverDate: '2027-03-15',
    warrantyUntil: null,
    updatedAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

export function aProject(overrides: Partial<Project> = {}): Project {
  return {
    ...aProjectSummary(),
    address: 'Landmark 3, Vinhomes Central Park, Bình Thạnh',
    description: 'Phong cách Japandi, 3 phòng ngủ',
    cancelReason: null,
    history: [
      {
        fromStage: null,
        toStage: 'SURVEY',
        note: null,
        changedById: 3,
        changedByName: 'Sale A1',
        changedAt: '2026-12-01T03:00:00Z',
      },
    ],
    milestones: (['LAYOUT_2D', 'RENDER_3D', 'TECHNICAL_DRAWINGS'] as const).map((milestone) => ({
      milestone,
      approved: false,
      revisionCount: 0,
      approvedAt: null,
      approvedById: null,
      approvedByName: null,
    })),
    milestoneHistory: [],
    createdById: 3,
    createdByName: 'Sale A1',
    createdAt: '2026-12-01T03:00:00Z',
    ...overrides,
  }
}

// Bảng: 2 dự án ở khảo sát, 1 ở thiết kế, 1 đã hủy
export function aProjectBoard(): ProjectBoard {
  return {
    type: 'DESIGN_AND_BUILD',
    columns: PIPELINES.DESIGN_AND_BUILD.map((stage) => ({
      stage,
      count: stage === 'SURVEY' ? 2 : stage === 'DESIGN' ? 1 : 0,
      projects:
        stage === 'SURVEY'
          ? [
              aProjectSummary(),
              aProjectSummary({ id: 2, code: 'DA000002', name: 'Nhà phố Gò Vấp' }),
            ]
          : stage === 'DESIGN'
            ? [aProjectSummary({ id: 3, code: 'DA000003', name: 'Biệt thự Thảo Điền', stage })]
            : [],
    })),
    cancelledCount: 1,
  }
}

export function aStore(overrides: Partial<Store> = {}): Store {
  return {
    id: 1,
    code: 'HCM',
    name: 'Chi nhánh Hồ Chí Minh',
    address: '12 Nguyễn Huệ, Quận 1',
    phone: '028 3822 1234',
    openingHours: '8:30 - 21:00',
    active: true,
    createdAt: '2026-12-01T03:00:00Z',
    updatedAt: '2026-12-01T03:00:00Z',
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
